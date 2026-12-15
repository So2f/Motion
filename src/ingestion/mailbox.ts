import { mayBeRelevant } from "@/extraction/classify";
import type { Email } from "@/extraction/email";
import { extract, type Extraction } from "@/extraction/extract";

/** Where emails come from: Gmail, or the fictional mailbox of the demo. */
export interface Mailbox {
  /** Newest first. `truncated` when there were more than the limit. */
  search(
    since: Date,
    signal: AbortSignal,
  ): Promise<{ ids: string[]; truncated: boolean }>;
  readHeader(
    id: string,
    signal: AbortSignal,
  ): Promise<{ subject: string; snippet: string }>;
  readMessage(
    id: string,
    signal: AbortSignal,
  ): Promise<{ email: Email; receivedAt: Date }>;
}

/** One email is gone or malformed. The others can still be read. */
export class UnreadableEmailError extends Error {}

/** What is kept of an email: structured facts and a date, never its text. */
export type Reading = { extraction: Extraction; receivedAt: Date };
export type MailboxReport = {
  readings: Reading[];
  scanned: number;
  unreadable: number;
  truncated: boolean;
};

/** Reads one email at a time and forgets it as soon as its facts are extracted. */
export async function readMailbox(
  mailbox: Mailbox,
  since: Date,
  onProgress: (progress: { done: number; total: number; kept: number }) => void,
  signal: AbortSignal,
): Promise<MailboxReport> {
  const { ids, truncated } = await mailbox.search(since, signal);
  const readings: Reading[] = [];
  let unreadable = 0;
  onProgress({ done: 0, total: ids.length, kept: 0 });
  for (const [index, id] of ids.entries()) {
    try {
      const { subject, snippet } = await mailbox.readHeader(id, signal);
      // The body is only opened when the header does not already rule the email out.
      if (mayBeRelevant(subject, snippet)) {
        const { email, receivedAt } = await mailbox.readMessage(id, signal);
        const extraction = extract(email);
        if (extraction) readings.push({ extraction, receivedAt });
      }
    } catch (error) {
      if (!(error instanceof UnreadableEmailError)) throw error;
      unreadable++;
    }
    onProgress({ done: index + 1, total: ids.length, kept: readings.length });
  }
  return { readings, scanned: ids.length, unreadable, truncated };
}
