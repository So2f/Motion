import type { Category, Email } from "../email";

/** A synthetic email with the answer a careful human reader would give. */
export type CorpusCase = {
  email: Email;
  /** null: the email says nothing about an application and must be ignored. */
  category: Category | null;
  company: string | null;
  jobTitle: string | null;
};

export const about = (
  category: Category,
  company: string | null,
  jobTitle: string | null,
  from: string,
  subject: string,
  body: string,
): CorpusCase => ({
  email: { from, subject, body },
  category,
  company,
  jobTitle,
});

export const unrelated = (
  from: string,
  subject: string,
  body: string,
): CorpusCase => ({
  email: { from, subject, body },
  category: null,
  company: null,
  jobTitle: null,
});
