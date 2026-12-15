"use client";

import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { ApplicationSourceLabel } from "@/components/identity/application-source";
import { CompanyLogo } from "@/components/identity/company-logo";
import { Badge } from "@/components/ui/badge";
import type { Application } from "@/domain/application";
import { columnOf } from "@/domain/board";
import { COLUMN_LABELS, OUTCOME_LABELS, PRIORITY_LABELS } from "@/lib/labels";
import { COLUMN_STYLES, OUTCOME_STYLES, PRIORITY_STYLES } from "@/lib/styles";
import { useApplications } from "./applications-provider";

export function ApplicationTable({
  applications,
}: {
  applications: Application[];
}) {
  const { setEditor } = useApplications();
  const rows = [...applications].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );

  return (
    <div className="overflow-x-auto rounded-xl bg-white p-6 shadow-lg">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">
          Candidatures, les plus récemment modifiées d&apos;abord
        </caption>
        <thead className="text-muted-foreground border-b">
          <tr>
            {["Poste", "Entreprise", "Source", "Étape", "Envoyée le", "Priorité"].map(
              (heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="py-2 pr-4 font-medium whitespace-nowrap"
                >
                  {heading}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((application) => (
            <tr key={application.id} className="hover:bg-muted/50 border-b">
              <td className="py-2.5 pr-4">
                <button
                  type="button"
                  onClick={() =>
                    setEditor({ mode: "edit", id: application.id })
                  }
                  className="focus-visible:ring-ring cursor-pointer rounded-sm text-left font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2"
                >
                  {application.jobTitle}
                </button>
              </td>
              <td className="py-2.5 pr-4">
                <span className="flex items-center gap-2.5">
                  <CompanyLogo
                    name={application.company}
                    website={application.companyWebsite}
                    size={28}
                  />
                  {application.company}
                </span>
              </td>
              <td className="max-w-44 py-2.5 pr-4 text-gray-600">
                {application.source ? (
                  <ApplicationSourceLabel
                    source={application.source}
                    customLabel={application.sourceLabel}
                    className="max-w-full"
                  />
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </td>
              <td className="py-2.5 pr-4 whitespace-nowrap">
                {application.outcome ? (
                  <Badge className={OUTCOME_STYLES[application.outcome]}>
                    {OUTCOME_LABELS[application.outcome]}
                  </Badge>
                ) : (
                  <Badge className={COLUMN_STYLES[columnOf(application)].badge}>
                    {COLUMN_LABELS[columnOf(application)]}
                  </Badge>
                )}
              </td>
              <td className="py-2.5 pr-4 whitespace-nowrap tabular-nums">
                {application.appliedOn
                  ? format(parseISO(application.appliedOn), "d MMM yyyy", {
                      locale: fr,
                    })
                  : "—"}
              </td>
              <td className="py-2.5 pr-4">
                <Badge className={PRIORITY_STYLES[application.priority]}>
                  {PRIORITY_LABELS[application.priority]}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
