/** An email reduced to what extraction needs. Lives in memory only: never store or log it. */
export type Email = {
  /** Raw sender, such as `Acme Careers <jobs@acme.example>`. */
  from: string;
  subject: string;
  /** Plain text or HTML. */
  body: string;
};

/** What an email says about an application, in the order a hiring process goes. */
export const CATEGORIES = [
  "received",
  "in_progress",
  "interview",
  "offer",
  "rejection",
] as const;
export type Category = (typeof CATEGORIES)[number];
