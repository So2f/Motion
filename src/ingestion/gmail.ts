import { format } from "date-fns";
import { z } from "zod";
import { UnreadableEmailError, type Mailbox } from "./mailbox";

const API = "https://gmail.googleapis.com/gmail/v1/users/me/messages";
const MAX_MESSAGES = 300;
// Gmail allows 6,000 quota units per minute and per user, so one unit every 10 ms.
const MS_PER_UNIT = 10;
const COST = { list: 5, header: 20, message: 60 };
const MAX_ATTEMPTS = 5;

/** Wide on purpose: the extraction rules decide, this only avoids reading the whole mailbox. */
const KEYWORDS = [
  "subject:candidature",
  "subject:postulé",
  "subject:entretien",
  "subject:recrutement",
  "subject:application",
  "subject:applying",
  "subject:interview",
  '"votre candidature"',
  '"ta candidature"',
  '"avoir postulé"',
  '"votre entretien"',
  '"your application"',
  '"for applying"',
  '"offer letter"',
  '"promesse d\'embauche"',
];

export type GmailErrorCode =
  "expired" | "api_disabled" | "forbidden" | "quota" | "unavailable";

/** Carries a code only: responses may quote emails, so they never reach an error message. */
export class GmailError extends Error {
  constructor(readonly code: GmailErrorCode) {
    super(`Gmail request failed: ${code}`);
    this.name = "GmailError";
  }
}

type Part = {
  mimeType?: string;
  filename?: string;
  headers?: { name: string; value: string }[];
  body?: { data?: string };
  parts?: Part[];
};
const headersSchema = z.array(
  z.object({ name: z.string(), value: z.string() }),
);
const partSchema: z.ZodType<Part> = z.object({
  mimeType: z.string().optional(),
  filename: z.string().optional(),
  headers: headersSchema.optional(),
  body: z.object({ data: z.string().optional() }).optional(),
  get parts() {
    return z.array(partSchema).optional();
  },
});
const listSchema = z.object({
  messages: z.array(z.object({ id: z.string() })).optional(),
  nextPageToken: z.string().optional(),
});
const messageSchema = z.object({
  snippet: z.string().default(""),
  internalDate: z.string().regex(/^\d+$/),
  payload: partSchema,
});

/** Read-only access to Gmail from the browser. The token stays in memory. */
export function createGmailMailbox(
  accessToken: string,
  sleep: (ms: number) => Promise<void> = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms)),
): Mailbox {
  let nextSlot = 0;

  const request = async <T>(
    path: string,
    cost: number,
    schema: z.ZodType<T>,
    signal: AbortSignal,
  ) => {
    for (let attempt = 1; ; attempt++) {
      const now = Date.now();
      const wait = nextSlot - now;
      nextSlot = Math.max(nextSlot, now) + cost * MS_PER_UNIT;
      if (wait > 0) await sleep(wait);
      signal.throwIfAborted();

      const response = await fetch(`${API}${path}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
        signal,
      });
      if (response.ok) {
        const result = schema.safeParse(await response.json());
        if (result.success) return result.data;
        // Not attached as a cause: the details could quote the email.
        throw new UnreadableEmailError("Unexpected Gmail response");
      }
      if (response.status === 404)
        throw new UnreadableEmailError("Email not found");

      const code = await errorCode(response);
      if (
        (code !== "quota" && code !== "unavailable") ||
        attempt === MAX_ATTEMPTS
      ) {
        throw new GmailError(code);
      }
      await sleep(2 ** attempt * 1000);
    }
  };
  const header = (part: Part, name: string) =>
    part.headers?.find((item) => item.name.toLowerCase() === name)?.value ?? "";

  return {
    async search(since, signal) {
      const query = `after:${format(since, "yyyy/MM/dd")} -in:sent -in:drafts -in:chats {${KEYWORDS.join(" ")}}`;
      const ids: string[] = [];
      let pageToken: string | undefined;
      do {
        const params = new URLSearchParams({ q: query, maxResults: "100" });
        if (pageToken) params.set("pageToken", pageToken);
        const page = await request(`?${params}`, COST.list, listSchema, signal);
        ids.push(...(page.messages ?? []).map(({ id }) => id));
        pageToken = page.nextPageToken;
      } while (pageToken && ids.length < MAX_MESSAGES);
      return {
        ids: ids.slice(0, MAX_MESSAGES),
        truncated: pageToken !== undefined || ids.length > MAX_MESSAGES,
      };
    },
    async readHeader(id, signal) {
      const path = `/${encodeURIComponent(id)}?format=metadata&metadataHeaders=Subject`;
      const { payload, snippet } = await request(
        path,
        COST.header,
        messageSchema,
        signal,
      );
      return { subject: header(payload, "subject"), snippet };
    },
    async readMessage(id, signal) {
      const path = `/${encodeURIComponent(id)}?format=full`;
      const { payload, internalDate } = await request(
        path,
        COST.message,
        messageSchema,
        signal,
      );
      return {
        email: {
          from: header(payload, "from"),
          subject: header(payload, "subject"),
          body: bodyOf(payload),
        },
        receivedAt: new Date(Number(internalDate)),
      };
    },
  };
}

async function errorCode(response: Response): Promise<GmailErrorCode> {
  if (response.status === 401) return "expired";
  if (response.status === 429) return "quota";
  if (response.status >= 500) return "unavailable";
  const details = await response.text().catch(() => "");
  if (/rateLimitExceeded/i.test(details)) return "quota";
  if (/accessNotConfigured|SERVICE_DISABLED/.test(details))
    return "api_disabled";
  return "forbidden";
}

/** Plain text when there is a real one, HTML otherwise. Attachments are never read. */
function bodyOf(payload: Part): string {
  const texts: Record<string, string> = {};
  const visit = (part: Part) => {
    const type = part.mimeType ?? "";
    if (
      !part.filename &&
      part.body?.data &&
      (type === "text/plain" || type === "text/html")
    ) {
      texts[type] ??= decode(part);
    }
    part.parts?.forEach(visit);
  };
  visit(payload);
  const plain = texts["text/plain"] ?? "";
  // Some senders put a "view this email online" stub in the plain version.
  return plain.trim().length > 80 ? plain : (texts["text/html"] ?? plain);
}

function decode({ body, headers }: Part): string {
  let binary: string;
  try {
    binary = atob((body?.data ?? "").replace(/-/g, "+").replace(/_/g, "/"));
  } catch {
    throw new UnreadableEmailError("Malformed email body");
  }
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const contentType = headers?.find(
    ({ name }) => name.toLowerCase() === "content-type",
  )?.value;
  const charset = /charset="?([\w-]+)/i.exec(contentType ?? "")?.[1] ?? "utf-8";
  try {
    return new TextDecoder(charset).decode(bytes);
  } catch {
    return new TextDecoder().decode(bytes);
  }
}
