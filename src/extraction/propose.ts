import {
  normalize,
  STAGES,
  type Application,
  type ApplicationInput,
  type Progress,
  type Stage,
} from "@/domain/application";
import type { Category } from "./email";
import type { Extraction } from "./extract";
import { companyKey } from "./fields";

/** `sure` means it could be applied without asking. Anything else needs the user. */
export type Match = { application: Application | null; sure: boolean };
export type Proposal =
  | {
      kind: "create";
      progress: Progress;
      appliedOn: string | null;
      sure: boolean;
    }
  | { kind: "update"; changes: Partial<ApplicationInput>; sure: boolean }
  | { kind: "nothing"; reason: "closed" | "already_known" };

const STAGE_OF: Record<Exclude<Category, "rejection">, Stage> = {
  received: "applied",
  in_progress: "in_progress",
  interview: "interview",
  offer: "offer",
};

/** Finds the application an email is about. null means it is a new one. */
export function findApplication(
  { company, jobTitle }: Pick<Extraction, "company" | "jobTitle">,
  applications: Application[],
): Match {
  if (!company) return { application: null, sure: false };
  const key = companyKey(company.value);
  const sameCompany = applications.filter(
    (item) => companyKey(item.company) === key,
  );
  if (sameCompany.length === 0)
    return { application: null, sure: company.sure };

  if (!jobTitle) {
    const open = sameCompany.filter(({ outcome }) => !outcome);
    const [candidate] = open.length > 0 ? open : sameCompany;
    return { application: candidate, sure: company.sure && open.length === 1 };
  }

  const ranked = sameCompany
    .map((application) => ({
      application,
      score: similarity(application.jobTitle, jobTitle.value),
    }))
    // With equal titles, an application still open is the likelier one.
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(!!a.application.outcome) - Number(!!b.application.outcome),
    );
  const [best, second] = ranked;
  if (best.score < 0.5)
    return { application: null, sure: company.sure && jobTitle.sure };
  return {
    application: best.application,
    sure: company.sure && best.score === 1 && second?.score !== 1,
  };
}

/** Turns the email into a change. It never moves an application backwards or reopens it. */
export function propose(
  { category, company, jobTitle }: Extraction,
  { application, sure }: Match,
  receivedAt: Date,
  receivedOn: string,
): Proposal {
  if (!application) {
    return {
      kind: "create",
      progress:
        category === "rejection"
          ? { stage: "applied", outcome: "rejected" }
          : { stage: STAGE_OF[category], outcome: null },
      // Other emails come later: the real date is unknown.
      appliedOn: category === "received" ? receivedOn : null,
      // An interview for an unknown application may belong to one under another name.
      sure:
        sure && category === "received" && !!company?.sure && !!jobTitle?.sure,
    };
  }

  if (application.outcome) return { kind: "nothing", reason: "closed" };
  // What happened since, including the user's own corrections, wins over an older email.
  const isOld = application.events.some(
    ({ occurredAt }) => new Date(occurredAt) > receivedAt,
  );
  const update = (changes: Partial<ApplicationInput>): Proposal => ({
    kind: "update",
    changes,
    sure: sure && !isOld,
  });

  if (category === "rejection") {
    const stage = application.stage === "saved" ? "applied" : application.stage;
    return update({
      stage,
      outcome: "rejected",
      appliedOn: application.appliedOn,
    });
  }
  const stage = STAGE_OF[category];
  const appliedOn =
    application.appliedOn ?? (category === "received" ? receivedOn : null);
  if (STAGES.indexOf(stage) > STAGES.indexOf(application.stage))
    return update({ stage, appliedOn });
  if (appliedOn !== application.appliedOn) return update({ appliedOn });
  return { kind: "nothing", reason: "already_known" };
}

/** Share of words two job titles have in common, from 0 to 1. */
function similarity(a: string, b: string): number {
  const left = titleWords(a);
  const right = titleWords(b);
  const common = [...left].filter((word) => right.has(word)).length;
  return common / Math.max(left.size, right.size, 1);
}

/** "Développeur·se front-end (H/F)" and "Développeuse frontend" give the same words. */
function titleWords(title: string): Set<string> {
  const words = normalize(title)
    .replace(/\b[hf]\s*\/\s*[hf]\b/g, " ")
    .replace(/·\p{L}+|\((e|se|ne|rice|trice)\)/gu, "")
    .replace(/\b(front|back|full)[\s-]?(end|stack)\b/g, "$1$2")
    .split(/[^\p{L}\p{N}+#]+/u)
    .filter(
      (word) =>
        word && !/^(de|d|du|des|la|le|les|l|en|et|of|the|and)$/.test(word),
    )
    .map((word) =>
      word
        .replace(/euse$/, "eur")
        .replace(/trice$/, "teur")
        .replace(/(?<=ieur)e$/, ""),
    );
  return new Set(words);
}
