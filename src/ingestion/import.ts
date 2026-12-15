import { format } from "date-fns";
import {
  createApplication,
  updateApplication,
  type Application,
  type DomainContext,
} from "@/domain/application";
import { companyKey } from "@/extraction/fields";
import { findApplication, propose } from "@/extraction/propose";
import type { Reading } from "./mailbox";

export type ImportedApplication = {
  /** As it would be saved. `jobTitle` is empty when no email gives it: the user must fill it in. */
  application: Application;
  /** The application before the import, or null when it is new. */
  before: Application | null;
  /** Every email behind it was read and linked with certainty. */
  sure: boolean;
  emails: number;
};

/** Replays the emails in order, as if they had been read one by one when they arrived. */
export function importReadings(
  readings: Reading[],
  existing: Application[],
  context: Omit<DomainContext, "email">,
): { found: ImportedApplication[]; withoutCompany: number } {
  const applications = new Map(existing.map((item) => [item.id, item]));
  const found = new Map<string, ImportedApplication>();
  let withoutCompany = 0;

  const ordered = readings.toSorted(
    (a, b) => a.receivedAt.getTime() - b.receivedAt.getTime(),
  );
  for (const { extraction, receivedAt } of ordered) {
    const { company, jobTitle } = extraction;
    if (!company) {
      withoutCompany++;
      continue;
    }
    let match = findApplication(extraction, [...applications.values()]);
    if (!match.application && jobTitle) {
      // An earlier email of this company did not give the title: this one does.
      const untitled = [...applications.values()].find(
        (item) =>
          item.jobTitle === "" &&
          companyKey(item.company) === companyKey(company.value),
      );
      if (untitled)
        match = {
          application: { ...untitled, jobTitle: jobTitle.value },
          sure: false,
        };
    }

    const emailContext = { ...context, email: { receivedAt } };
    const proposal = propose(
      extraction,
      match,
      receivedAt,
      format(receivedAt, "yyyy-MM-dd"),
    );
    let application = match.application;
    if (proposal.kind === "create") {
      application = createApplication(
        {
          company: company.value,
          jobTitle: jobTitle?.value ?? "",
          ...proposal.progress,
          appliedOn: proposal.appliedOn,
          jobUrl: null,
          salary: null,
          recruiter: null,
          notes: null,
          priority: "medium",
        },
        0,
        emailContext,
      );
    } else if (proposal.kind === "update" && application) {
      application = updateApplication(
        application,
        proposal.changes,
        emailContext,
      );
    }
    if (!application) continue;

    const previous = found.get(application.id);
    // An email that changes nothing is only worth counting for an application being imported.
    if (proposal.kind === "nothing" && !previous) continue;
    applications.set(application.id, application);
    found.set(application.id, {
      application,
      before: previous
        ? previous.before
        : (existing.find(({ id }) => id === application.id) ?? null),
      sure:
        (previous?.sure ?? true) &&
        (proposal.kind === "nothing" || proposal.sure),
      emails: (previous?.emails ?? 0) + 1,
    });
  }

  // Most recent news first, above the cards already on the board.
  const lastNews = ({ application }: ImportedApplication) =>
    application.events.at(-1)!.occurredAt;
  const top = Math.min(0, ...existing.map(({ position }) => position));
  const sorted = [...found.values()].sort((a, b) =>
    lastNews(b).localeCompare(lastNews(a)),
  );
  return {
    found: sorted.map((item, index) =>
      item.before
        ? item
        : {
            ...item,
            application: {
              ...item.application,
              position: top - sorted.length + index,
            },
          },
    ),
    withoutCompany,
  };
}
