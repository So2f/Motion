import { normalize } from "@/domain/application";
import type { CorpusCase } from "./corpus/case";
import { extract } from "./extract";
import { companyKey } from "./fields";

export type Report = {
  total: number;
  categoryCorrect: number;
  companyCorrect: number;
  jobTitleCorrect: number;
  /** "Received" emails read with enough certainty to create an application without asking. */
  autoCreated: number;
  autoCreatedCorrect: number;
  /** "Received" emails in the corpus. */
  received: number;
  /** Emails treated as being about an application although they are not. */
  falseAlarms: number;
  unrelated: number;
  errors: string[];
};

/** Compares the engine with the expected answers. Only for synthetic emails: it quotes subjects. */
export function evaluate(cases: CorpusCase[]): Report {
  const report: Report = {
    total: cases.length,
    categoryCorrect: 0,
    companyCorrect: 0,
    jobTitleCorrect: 0,
    autoCreated: 0,
    autoCreatedCorrect: 0,
    received: 0,
    falseAlarms: 0,
    unrelated: 0,
    errors: [],
  };
  for (const expected of cases) {
    const found = extract(expected.email);
    const company = found?.company?.value ?? null;
    const jobTitle = found?.jobTitle?.value ?? null;
    const okCategory = (found?.category ?? null) === expected.category;
    const okCompany =
      key(company, companyKey) === key(expected.company, companyKey);
    const okTitle =
      key(jobTitle, normalize) === key(expected.jobTitle, normalize);

    if (okCategory) report.categoryCorrect++;
    if (okCompany) report.companyCorrect++;
    if (okTitle) report.jobTitleCorrect++;
    if (expected.category === "received") report.received++;
    if (expected.category === null) {
      report.unrelated++;
      if (found) report.falseAlarms++;
    }
    if (
      found?.category === "received" &&
      found.company?.sure &&
      found.jobTitle?.sure
    ) {
      report.autoCreated++;
      if (okCategory && okCompany && okTitle) report.autoCreatedCorrect++;
    }
    if (!okCategory || !okCompany || !okTitle) {
      report.errors.push(
        `${expected.email.subject}\n    expected ${expected.category} | ${expected.company} | ${expected.jobTitle}\n    found    ${found?.category ?? null} | ${company} | ${jobTitle}`,
      );
    }
  }
  return report;
}

const key = (value: string | null, toKey: (value: string) => string) =>
  value && toKey(value);
