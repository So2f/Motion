"use client";

import { useState, type ReactNode } from "react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Progress } from "@/domain/application";
import type { Extraction } from "@/extraction/extract";
import type { Field } from "@/extraction/fields";
import { findApplication, propose, type Match } from "@/extraction/propose";
import { CATEGORY_LABELS, OUTCOME_LABELS, STAGE_LABELS } from "@/lib/labels";
import { COLUMN_STYLES } from "@/lib/styles";
import { useApplications } from "./applications-provider";

const NEW = "new";

/** Shows what was read, lets the user correct it, and applies it only on their click. */
export function EmailResult({
  extraction,
  receivedOn,
  onApplied,
}: {
  extraction: Extraction;
  receivedOn: string;
  onApplied: (message: string) => void;
}) {
  const { applications, status, create, update } = useApplications();
  const [company, setCompany] = useState(extraction.company?.value ?? "");
  const [jobTitle, setJobTitle] = useState(extraction.jobTitle?.value ?? "");
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const corrected: Extraction = {
    ...extraction,
    company: correct(extraction.company, company),
    jobTitle: correct(extraction.jobTitle, jobTitle),
  };
  const match: Match = pickedId
    ? {
        application: applications.find(({ id }) => id === pickedId) ?? null,
        sure: true,
      }
    : findApplication(corrected, applications);
  const { application } = match;
  // An email received today is as recent as now; other days have no known time.
  const isToday = receivedOn === format(new Date(), "yyyy-MM-dd");
  const receivedAt = isToday ? new Date() : new Date(`${receivedOn}T12:00`);
  const proposal = propose(corrected, match, receivedAt, receivedOn);
  const isIncomplete =
    proposal.kind === "create" && (!company.trim() || !jobTitle.trim());

  const apply = async () => {
    setIsSaving(true);
    let saved = false;
    if (proposal.kind === "create") {
      saved = await create(
        {
          ...proposal.progress,
          company: company.trim(),
          jobTitle: jobTitle.trim(),
          appliedOn: proposal.appliedOn,
          jobUrl: null,
          salary: null,
          recruiter: null,
          notes: null,
          priority: "medium",
        },
        { receivedAt },
      );
    } else if (proposal.kind === "update" && application) {
      saved = await update(application.id, proposal.changes, { receivedAt });
    }
    setIsSaving(false);
    if (saved) {
      onApplied(
        proposal.kind === "create"
          ? "Candidature ajoutée."
          : "Candidature mise à jour.",
      );
    }
  };

  return (
    <section className="space-y-5 rounded-xl bg-white p-6 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Ce que Motion a compris</h2>
        <Badge
          className={COLUMN_STYLES[CATEGORY_COLUMN[extraction.category]].badge}
        >
          {CATEGORY_LABELS[extraction.category]}
        </Badge>
      </div>

      <ResultField label="Entreprise" read={extraction.company} value={company}>
        <Input
          value={company}
          maxLength={200}
          onChange={(e) => setCompany(e.target.value)}
        />
      </ResultField>
      <ResultField label="Poste" read={extraction.jobTitle} value={jobTitle}>
        <Input
          value={jobTitle}
          maxLength={200}
          onChange={(e) => setJobTitle(e.target.value)}
        />
      </ResultField>
      <label className="block space-y-1.5 text-sm font-medium">
        Candidature concernée
        <select
          value={application?.id ?? NEW}
          onChange={({ target }) => setPickedId(target.value)}
          className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border px-3 text-base font-normal shadow-xs outline-none focus-visible:ring-[3px] md:text-sm"
        >
          <option value={NEW}>Nouvelle candidature</option>
          {applications.map((item) => (
            <option key={item.id} value={item.id}>
              {item.jobTitle}, {item.company}
            </option>
          ))}
        </select>
      </label>

      {proposal.kind === "nothing" ? (
        <p className="bg-accent rounded-md p-3 text-sm">
          {proposal.reason === "closed"
            ? "Cette candidature est déjà terminée. Motion ne la modifie pas."
            : "Ta candidature est déjà à cette étape ou plus loin. Rien à changer."}
        </p>
      ) : (
        <div className="space-y-3">
          <p className="text-sm">
            {proposal.kind === "create" ? (
              <>
                Ajouter cette candidature :{" "}
                <strong>{describe(proposal.progress)}</strong>
              </>
            ) : proposal.changes.stage ? (
              application && (
                <>
                  Mettre à jour : {describe(application)} →{" "}
                  <strong>
                    {describe({ ...application, ...proposal.changes })}
                  </strong>
                </>
              )
            ) : (
              "Compléter la date d'envoi de cette candidature."
            )}
          </p>
          {!proposal.sure && (
            <p className="rounded-md bg-yellow-100 p-3 text-sm text-yellow-900">
              Motion n&apos;est pas sûr de lui : vérifie avant de valider.
            </p>
          )}
          <Button
            onClick={apply}
            disabled={isSaving || isIncomplete || status !== "ready"}
          >
            {proposal.kind === "create"
              ? "Ajouter la candidature"
              : "Mettre à jour"}
          </Button>
        </div>
      )}
    </section>
  );
}

const CATEGORY_COLUMN = {
  received: "applied",
  in_progress: "in_progress",
  interview: "interview",
  offer: "offer",
  rejection: "closed",
} as const;

/** What the user typed is certain. An emptied field is unknown. */
function correct(read: Field | null, value: string): Field | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed === read?.value ? read : { value: trimmed, sure: true };
}

const describe = ({ stage, outcome }: Progress) =>
  outcome ? OUTCOME_LABELS[outcome] : STAGE_LABELS[stage];

function ResultField({
  label,
  read,
  value,
  children,
}: {
  label: string;
  read: Field | null;
  value: string;
  children: ReactNode;
}) {
  const hint = !read
    ? "Pas trouvé dans l'email"
    : !read.sure
      ? "À vérifier"
      : null;
  return (
    <label className="block space-y-1.5 text-sm font-medium">
      <span className="flex justify-between gap-2">
        {label}
        {hint && value === (read?.value ?? "") && (
          <span className="text-yellow-800">{hint}</span>
        )}
      </span>
      {children}
    </label>
  );
}
