"use client";

import { useState } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Progress } from "@/domain/application";
import { columnOf } from "@/domain/board";
import type { ImportedApplication } from "@/ingestion/import";
import type { MailboxReport } from "@/ingestion/mailbox";
import { OUTCOME_LABELS, STAGE_LABELS } from "@/lib/labels";
import { COLUMN_STYLES } from "@/lib/styles";
import { useApplications } from "./applications-provider";

type Draft = { isPicked: boolean; company: string; jobTitle: string };

/** The user decides what enters the board. Only certain results are ticked at first. */
export function ImportReview({
  report,
  found,
  withoutCompany,
  onCancel,
  onSaved,
}: {
  report: MailboxReport;
  found: ImportedApplication[];
  withoutCompany: number;
  onCancel: () => void;
  onSaved: (count: number) => void;
}) {
  const { saveAll } = useApplications();
  const [isSaving, setIsSaving] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(
      found.map(({ application, sure }) => [
        application.id,
        {
          isPicked: sure,
          company: application.company,
          jobTitle: application.jobTitle,
        },
      ]),
    ),
  );
  const isComplete = ({ company, jobTitle }: Draft) =>
    !!company.trim() && !!jobTitle.trim();
  const picked = found.filter(
    ({ application: { id } }) => drafts[id].isPicked && isComplete(drafts[id]),
  );
  const change = (id: string, next: Partial<Draft>) =>
    setDrafts((current) => ({ ...current, [id]: { ...current[id], ...next } }));

  const save = async () => {
    setIsSaving(true);
    const saved = await saveAll(
      picked.map(({ application }) => ({
        ...application,
        company: drafts[application.id].company.trim(),
        jobTitle: drafts[application.id].jobTitle.trim(),
      })),
    );
    setIsSaving(false);
    if (saved) onSaved(picked.length);
  };

  return (
    <section className="space-y-5 rounded-xl bg-white p-6 shadow-lg">
      <div>
        <h2 className="text-lg font-bold">
          {found.length === 0
            ? "Aucune nouvelle candidature"
            : found.length === 1
              ? "1 candidature trouvée"
              : `${found.length} candidatures trouvées`}
        </h2>
        <p className="text-muted-foreground text-sm">
          {report.scanned} emails parcourus, {report.readings.length} retenus.
          {withoutCompany > 0 &&
            ` ${withoutCompany} sans entreprise identifiable, laissés de côté.`}
          {report.unreadable > 0 && ` ${report.unreadable} illisibles.`}
          {report.truncated &&
            " Il y en avait davantage : seuls les plus récents ont été lus."}
        </p>
        {report.readings.length === 0 && (
          <p className="mt-3 text-sm">
            Motion n&apos;a pas trouvé de réponse à une candidature sur cette
            période. Dès que tu postules, relance l&apos;import : la
            confirmation suffit pour créer la carte.
          </p>
        )}
      </div>

      <ul className="divide-y">
        {found.map(({ application, before, sure, emails }) => {
          const draft = drafts[application.id];
          const name = `${draft.jobTitle || "Poste inconnu"}, ${draft.company}`;
          return (
            <li key={application.id} className="flex gap-3 py-4">
              <input
                type="checkbox"
                aria-label={`Garder ${name}`}
                checked={draft.isPicked && isComplete(draft)}
                disabled={!isComplete(draft)}
                onChange={({ target }) =>
                  change(application.id, { isPicked: target.checked })
                }
                className="accent-primary mt-1 size-4 shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-2">
                {before ? (
                  <p className="font-semibold">{name}</p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input
                      aria-label="Poste"
                      placeholder="Poste à compléter"
                      maxLength={200}
                      value={draft.jobTitle}
                      onChange={({ target }) =>
                        change(application.id, {
                          jobTitle: target.value,
                          isPicked: true,
                        })
                      }
                    />
                    <Input
                      aria-label="Entreprise"
                      maxLength={200}
                      value={draft.company}
                      onChange={({ target }) =>
                        change(application.id, { company: target.value })
                      }
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {before ? (
                    <>
                      <ProgressBadge progress={before} /> →{" "}
                      <ProgressBadge progress={application} />
                    </>
                  ) : (
                    <ProgressBadge progress={application} />
                  )}
                  <span className="text-muted-foreground">
                    {emails > 1
                      ? `${emails} emails, dernière nouvelle`
                      : "1 email,"}{" "}
                    le{" "}
                    {format(
                      new Date(application.events.at(-1)!.occurredAt),
                      "d MMM yyyy",
                      { locale: fr },
                    )}
                  </span>
                  {!sure && (
                    <Badge className="border-yellow-200 bg-yellow-100 text-yellow-800">
                      À vérifier
                    </Badge>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap gap-2">
        {found.length > 0 && (
          <Button onClick={save} disabled={isSaving || picked.length === 0}>
            {picked.length > 1
              ? `Enregistrer les ${picked.length} cochées`
              : "Enregistrer la sélection"}
          </Button>
        )}
        <Button variant="outline" onClick={onCancel} disabled={isSaving}>
          {found.length > 0 ? "Ne rien garder" : "Retour"}
        </Button>
      </div>
    </section>
  );
}

function ProgressBadge({ progress }: { progress: Progress }) {
  return (
    <Badge className={COLUMN_STYLES[columnOf(progress)].badge}>
      {progress.outcome
        ? OUTCOME_LABELS[progress.outcome]
        : STAGE_LABELS[progress.stage]}
    </Badge>
  );
}
