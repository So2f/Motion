import { classify } from "./classify";
import type { Category, Email } from "./email";
import { findCompany, findJobTitle, type Field } from "./fields";
import { tidy, toPlainText } from "./text";

/** Structured facts read in an email. Holds no subject, body or address. */
export type Extraction = {
  category: Category;
  /** null when the email does not say: never guessed. */
  company: Field | null;
  jobTitle: Field | null;
};

/** Reads an email with fixed rules only. null when it is not about an application. */
export function extract(email: Email): Extraction | null {
  const subject = tidy(email.subject.slice(0, 500)).replace(/\n/g, " ");
  const from = tidy(email.from.slice(0, 300)).replace(/\n/g, " ");
  const text = toPlainText(email.body);

  const category = classify(subject, text);
  if (!category) return null;
  const company = findCompany(from, subject, text);
  return {
    category,
    company,
    jobTitle: findJobTitle(subject, text, company?.value ?? null),
  };
}
