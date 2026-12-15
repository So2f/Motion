import { afterEach, describe, expect, it, vi } from "vitest";
import { createDemoApplications } from "@/data/demo-applications";
import { createDemoMailbox } from "@/data/demo-mailbox";
import { applicationSchema } from "@/domain/application";
import type { Category } from "@/extraction/email";
import { createGmailMailbox } from "./gmail";
import { importReadings } from "./import";
import { readMailbox, type Reading } from "./mailbox";

const NOW = new Date("2026-12-14T12:00:00Z");
let id = 0;
const context = { now: NOW, newId: () => `id-${id++}` };
const signal = new AbortController().signal;

const reading = (
  category: Category,
  day: string,
  company: string | null,
  jobTitle: string | null,
): Reading => ({
  extraction: {
    category,
    company: company === null ? null : { value: company, sure: true },
    jobTitle: jobTitle === null ? null : { value: jobTitle, sure: true },
  },
  receivedAt: new Date(`${day}T09:00:00Z`),
});

describe("turning a mailbox into applications", () => {
  it("replays emails in order, whatever order they are read in", () => {
    const { found } = importReadings(
      [
        reading("rejection", "2026-12-10", "Acme", "Comptable"),
        reading("interview", "2026-12-05", "Acme", "Comptable"),
        reading("received", "2026-12-01", "Acme", "Comptable"),
      ],
      [],
      context,
    );
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({
      before: null,
      sure: true,
      emails: 3,
      application: {
        stage: "interview",
        outcome: "rejected",
        appliedOn: "2026-12-01",
      },
    });
    expect(
      found[0].application.events.map((event) => event.occurredAt.slice(0, 10)),
    ).toEqual(["2026-12-01", "2026-12-05", "2026-12-10"]);
    expect(applicationSchema.safeParse(found[0].application).success).toBe(
      true,
    );
  });

  it("finds nothing new when the same emails are read again", () => {
    const readings = [
      reading("received", "2026-12-01", "Acme", "Comptable"),
      reading("interview", "2026-12-05", "Acme", "Comptable"),
    ];
    const first = importReadings(readings, [], context).found.map(
      ({ application }) => application,
    );
    expect(importReadings(readings, first, context).found).toEqual([]);
  });

  it("completes a missing title with a later email, and asks for it otherwise", () => {
    const untitled = reading("received", "2026-12-01", "Acme", null);
    expect(importReadings([untitled], [], context).found[0]).toMatchObject({
      sure: false,
      application: { jobTitle: "" },
    });
    const { found } = importReadings(
      [untitled, reading("interview", "2026-12-05", "Acme", "Comptable")],
      [],
      context,
    );
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({
      application: { jobTitle: "Comptable", stage: "interview" },
    });
  });

  it("sets aside emails without a company", () => {
    expect(
      importReadings(
        [reading("received", "2026-12-01", null, "Comptable")],
        [],
        context,
      ),
    ).toEqual({
      found: [],
      withoutCompany: 1,
    });
  });

  it("imports the demo mailbox", async () => {
    const report = await readMailbox(
      createDemoMailbox(NOW),
      NOW,
      () => {},
      signal,
    );
    const { found } = importReadings(
      report.readings,
      createDemoApplications(NOW),
      context,
    );
    expect(
      found.map(
        ({ application: { company, stage, outcome }, before, sure }) => [
          company,
          outcome ?? stage,
          before !== null,
          sure,
        ],
      ),
    ).toEqual([
      ["Brumaire Labs", "interview", true, true],
      ["Coquelicot Santé", "rejected", true, true],
      ["Verger Numérique", "in_progress", false, false],
      ["Quai Nord", "interview", false, true],
      ["Harbor Lane", "applied", false, true],
    ]);
  });
});

describe("Gmail client", () => {
  afterEach(() => vi.unstubAllGlobals());

  const encode = (text: string) =>
    Buffer.from(text, "utf8").toString("base64url");
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status });
  const stub = (answer: (url: URL) => Response) => {
    const calls: { url: URL; init?: RequestInit }[] = [];
    vi.stubGlobal("fetch", async (input: string, init?: RequestInit) => {
      calls.push({ url: new URL(input), init });
      return answer(new URL(input));
    });
    return calls;
  };
  const noSleep = async () => {};
  const mailbox = () => createGmailMailbox("token", noSleep);
  const payload = {
    mimeType: "multipart/mixed",
    headers: [
      { name: "From", value: "Acme <rh@acme.example>" },
      { name: "Subject", value: "Votre candidature" },
    ],
    parts: [
      {
        mimeType: "multipart/alternative",
        parts: [
          { mimeType: "text/plain", body: { data: encode("Voir en ligne") } },
          {
            mimeType: "text/html",
            body: { data: encode("<p>Reçue, « merci »</p>") },
          },
        ],
      },
      {
        mimeType: "text/plain",
        filename: "cv.txt",
        body: { data: encode("private") },
      },
    ],
  };

  it("sends the token in a header, never in the address", async () => {
    const calls = stub(() => json({ messages: [{ id: "a" }] }));
    await mailbox().search(NOW, signal);
    expect(calls[0].url.href).not.toContain("token=");
    expect(calls[0].init?.headers).toEqual({ Authorization: "Bearer token" });
    expect(calls[0].url.searchParams.get("q")).toContain("after:2026/12/14");
  });

  it("follows pages and stops at the limit", async () => {
    let page = 0;
    const calls = stub(() =>
      json({
        messages: Array.from({ length: 100 }, (_, i) => ({
          id: `${page}-${i}`,
        })),
        nextPageToken: `${++page}`,
      }),
    );
    const { ids, truncated } = await mailbox().search(NOW, signal);
    expect([ids.length, truncated, calls.length]).toEqual([300, true, 3]);
  });

  it("decodes the message, prefers HTML to a stub and ignores attachments", async () => {
    stub(() => json({ internalDate: "1796000000000", payload }));
    expect(await mailbox().readMessage("a", signal)).toEqual({
      email: {
        from: "Acme <rh@acme.example>",
        subject: "Votre candidature",
        body: "<p>Reçue, « merci »</p>",
      },
      receivedAt: new Date(1796000000000),
    });
  });

  it("does not open emails whose header rules them out", async () => {
    const calls = stub((url) =>
      url.searchParams.has("q")
        ? json({ messages: [{ id: "a" }] })
        : json({
            internalDate: "1",
            snippet: "Votre alerte emploi",
            payload: {
              headers: [{ name: "Subject", value: "12 nouvelles offres" }],
            },
          }),
    );
    await readMailbox(mailbox(), NOW, () => {}, signal);
    expect(calls.map(({ url }) => url.searchParams.get("format"))).toEqual([
      null,
      "metadata",
    ]);
  });

  it("retries when Gmail asks to slow down, and gives up on a refused access", async () => {
    let attempts = 0;
    stub(() => (++attempts < 3 ? json({}, 429) : json({})));
    expect((await mailbox().search(NOW, signal)).ids).toEqual([]);
    expect(attempts).toBe(3);

    stub(() => json({}, 401));
    await expect(mailbox().search(NOW, signal)).rejects.toMatchObject({
      code: "expired",
    });
    stub(() =>
      json({ error: { details: [{ reason: "SERVICE_DISABLED" }] } }, 403),
    );
    await expect(mailbox().search(NOW, signal)).rejects.toMatchObject({
      code: "api_disabled",
    });
  });

  it("skips a deleted email and keeps the others", async () => {
    stub((url) =>
      url.searchParams.has("q")
        ? json({ messages: [{ id: "gone" }, { id: "a" }] })
        : url.pathname.endsWith("/gone")
          ? json({}, 404)
          : json({ internalDate: "1", payload: { headers: [] } }),
    );
    expect(await readMailbox(mailbox(), NOW, () => {}, signal)).toMatchObject({
      scanned: 2,
      unreadable: 1,
    });
  });

  it("stops when cancelled", async () => {
    stub(() => json({}));
    await expect(mailbox().search(NOW, AbortSignal.abort())).rejects.toThrow();
  });
});
