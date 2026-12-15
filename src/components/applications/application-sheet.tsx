"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ExternalLink } from "lucide-react";
import { CompanyLogo } from "@/components/identity/company-logo";
import { APPLICATION_SOURCES, detectSourceFromUrl } from "@/domain/application-source";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  applicationInputSchema,
  OUTCOMES,
  PRIORITIES,
  STAGES,
  type Application,
  type ApplicationFormValues,
  type InputErrorCode,
  type Progress,
} from "@/domain/application";
import {
  ERROR_LABELS,
  OUTCOME_LABELS,
  PRIORITY_LABELS,
  SOURCE_LABELS,
  STAGE_LABELS,
} from "@/lib/labels";
import { useApplications } from "./applications-provider";

type FieldName = keyof ApplicationFormValues;
type FieldErrors = Partial<Record<FieldName, string>>;

const CONTROL_CLASS =
  "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive w-full rounded-md border px-3 text-base shadow-xs outline-none focus-visible:ring-[3px] md:text-sm";

export function ApplicationSheet() {
  const { applications, editor, setEditor } = useApplications();
  const application =
    editor.mode === "edit"
      ? applications.find(({ id }) => id === editor.id)
      : undefined;
  const isOpen = editor.mode === "create" || application !== undefined;
  const close = () => setEditor({ mode: "closed" });

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && close()}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-lg">
        <SheetHeader className="flex-row items-center gap-3 pr-12">
          {application && (
            <CompanyLogo
              name={application.company}
              website={application.companyWebsite}
              size={40}
            />
          )}
          <div className="min-w-0 space-y-1.5">
          <SheetTitle>
            {application ? application.jobTitle : "Nouvelle candidature"}
          </SheetTitle>
          <SheetDescription>
            {application
              ? application.company
              : "Seuls le poste et l'entreprise sont obligatoires."}
          </SheetDescription>
          </div>
        </SheetHeader>
        {/* The key resets the form when another application is opened. */}
        <ApplicationForm
          key={application?.id ?? "new"}
          application={application}
          onDone={close}
        />
        {application && <Timeline application={application} />}
      </SheetContent>
    </Sheet>
  );
}

function ApplicationForm({
  application,
  onDone,
}: {
  application?: Application;
  onDone: () => void;
}) {
  const { create, update, remove } = useApplications();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const run = async (action: () => Promise<boolean>) => {
    setIsSaving(true);
    const saved = await action();
    setIsSaving(false);
    // On failure the form stays open, so nothing typed is lost.
    if (saved) onDone();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const result = applicationInputSchema.safeParse(
      Object.fromEntries(new FormData(form)),
    );
    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const { path, message } of result.error.issues) {
        nextErrors[path[0] as FieldName] ??=
          ERROR_LABELS[message as InputErrorCode] ??
          "Cette valeur n'est pas valide.";
      }
      setErrors(nextErrors);
      const firstInvalid = form.elements.namedItem(
        String(result.error.issues[0].path[0]),
      );
      if (firstInvalid instanceof HTMLElement) firstInvalid.focus();
      return;
    }
    setErrors({});
    await run(() =>
      application ? update(application.id, result.data) : create(result.data),
    );
  };

  const control = (name: FieldName) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-4 p-4 sm:grid-cols-2"
    >
      <Field name="jobTitle" label="Poste" error={errors.jobTitle} wide>
        <Input
          {...control("jobTitle")}
          required
          defaultValue={application?.jobTitle}
        />
      </Field>
      <Field name="company" label="Entreprise" error={errors.company} wide>
        <Input
          {...control("company")}
          required
          defaultValue={application?.company}
        />
      </Field>
      <Field name="stage" label="Étape" error={errors.stage}>
        <select
          {...control("stage")}
          defaultValue={application?.stage ?? "applied"}
          className={`${CONTROL_CLASS} h-9`}
        >
          {STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {STAGE_LABELS[stage]}
            </option>
          ))}
        </select>
      </Field>
      <Field name="outcome" label="Résultat" error={errors.outcome}>
        <select
          {...control("outcome")}
          defaultValue={application?.outcome ?? ""}
          className={`${CONTROL_CLASS} h-9`}
        >
          <option value="">Pas encore de résultat</option>
          {OUTCOMES.map((outcome) => (
            <option key={outcome} value={outcome}>
              {OUTCOME_LABELS[outcome]}
            </option>
          ))}
        </select>
      </Field>
      <Field name="appliedOn" label="Date d'envoi" error={errors.appliedOn}>
        <Input
          {...control("appliedOn")}
          type="date"
          defaultValue={application?.appliedOn ?? ""}
        />
      </Field>
      <Field name="priority" label="Priorité" error={errors.priority}>
        <select
          {...control("priority")}
          defaultValue={application?.priority ?? "medium"}
          className={`${CONTROL_CLASS} h-9`}
        >
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </select>
      </Field>
      <Field name="jobUrl" label="Lien de l'offre" error={errors.jobUrl} wide>
        <Input
          {...control("jobUrl")}
          type="url"
          placeholder="https://"
          defaultValue={application?.jobUrl ?? ""}
        />
        {application?.jobUrl && (
          <a
            href={application.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline"
          >
            Ouvrir l&apos;offre <ExternalLink aria-hidden className="size-3" />
          </a>
        )}
      </Field>
      <SourceFields application={application} errors={errors} control={control} />
      <Field
        name="companyWebsite"
        label="Site de l'entreprise"
        error={errors.companyWebsite}
        wide
      >
        <Input
          {...control("companyWebsite")}
          inputMode="url"
          placeholder="spotify.com"
          defaultValue={application?.companyWebsite ?? ""}
        />
        <p className="text-muted-foreground text-xs">
          Facultatif. Il permet d&apos;afficher le logo de l&apos;entreprise
          quand Motion le connaît.
        </p>
      </Field>
      <Field name="recruiter" label="Contact" error={errors.recruiter}>
        <Input
          {...control("recruiter")}
          defaultValue={application?.recruiter ?? ""}
        />
      </Field>
      <Field
        name="salary"
        label="Salaire annuel brut (€)"
        error={errors.salary}
      >
        <Input
          {...control("salary")}
          inputMode="decimal"
          defaultValue={application?.salary ?? ""}
        />
      </Field>
      <Field name="notes" label="Notes" error={errors.notes} wide>
        <textarea
          {...control("notes")}
          rows={4}
          defaultValue={application?.notes ?? ""}
          className={`${CONTROL_CLASS} py-2`}
        />
      </Field>

      <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
        <Button type="submit" disabled={isSaving}>
          {application ? "Enregistrer" : "Ajouter la candidature"}
        </Button>
        {application && !isConfirmingDelete && (
          <Button
            type="button"
            variant="ghost"
            className="text-destructive ml-auto"
            onClick={() => setIsConfirmingDelete(true)}
          >
            Supprimer
          </Button>
        )}
      </div>
      {application && isConfirmingDelete && (
        <div
          role="group"
          aria-label="Confirmer la suppression"
          className="space-y-3 rounded-md border p-3 text-sm sm:col-span-2"
        >
          <p>
            Supprimer cette candidature et son historique ? C&apos;est
            définitif.
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={isSaving}
              onClick={() => run(() => remove(application.id))}
            >
              Supprimer définitivement
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              autoFocus
              onClick={() => setIsConfirmingDelete(false)}
            >
              Annuler
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}

function Field({
  name,
  label,
  error,
  wide,
  children,
}: {
  name: FieldName;
  label: string;
  error?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`space-y-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className="text-destructive text-sm">
          {error}
        </p>
      )}
    </div>
  );
}

function Timeline({ application }: { application: Application }) {
  return (
    <section className="border-t p-4">
      <h3 className="mb-3 text-sm font-semibold">Historique</h3>
      <ol className="space-y-2 text-sm">
        {application.events.toReversed().map((event) => (
          <li key={event.id} className="flex justify-between gap-4">
            <span>
              {event.type === "created"
                ? `Ajoutée : ${describeProgress(event.to)}`
                : `${describeProgress(event.from)} → ${describeProgress(event.to)}`}
            </span>
            <time
              dateTime={event.occurredAt}
              className="text-muted-foreground shrink-0"
            >
              {event.source === "email"
                ? `${format(new Date(event.occurredAt), "d MMM yyyy", { locale: fr })}, par email`
                : format(new Date(event.occurredAt), "d MMM yyyy, HH:mm", {
                    locale: fr,
                  })}
            </time>
          </li>
        ))}
      </ol>
    </section>
  );
}

const describeProgress = ({ stage, outcome }: Progress) =>
  outcome ? OUTCOME_LABELS[outcome] : STAGE_LABELS[stage];

/**
 * Where the candidate applied. Pasting the posting link picks the platform when the field is still
 * empty; the user can always change it. "Autre" asks for a name.
 */
function SourceFields({
  application,
  errors,
  control,
}: {
  application?: Application;
  errors: FieldErrors;
  control: (name: FieldName) => Record<string, unknown>;
}) {
  const [source, setSource] = useState<string>(application?.source ?? "");

  return (
    <>
      <Field name="source" label="Source" error={errors.source}>
        <select
          {...control("source")}
          value={source}
          onChange={(event) => setSource(event.target.value)}
          className={`${CONTROL_CLASS} h-9`}
        >
          <option value="">Non renseignée</option>
          {APPLICATION_SOURCES.filter((id) => id !== "unknown").map((id) => (
            <option key={id} value={id}>
              {SOURCE_LABELS[id]}
            </option>
          ))}
        </select>
      </Field>
      {source === "other" ? (
        <Field name="sourceLabel" label="Nom de la source" error={errors.sourceLabel}>
          <Input
            {...control("sourceLabel")}
            maxLength={80}
            placeholder="Salon, forum, newsletter…"
            defaultValue={application?.sourceLabel ?? ""}
          />
        </Field>
      ) : (
        <div aria-hidden className="hidden sm:block" />
      )}
      <SourceFromLink onDetect={(found) => setSource((current) => current || found)} />
    </>
  );
}

/** Listens to the posting link field, which lives elsewhere in the form. */
function SourceFromLink({ onDetect }: { onDetect: (source: string) => void }) {
  return (
    <input
      type="hidden"
      ref={(node) => {
        const field = node?.form?.elements.namedItem("jobUrl");
        if (!(field instanceof HTMLInputElement)) return;
        const listener = () => {
          const found = detectSourceFromUrl(field.value.trim());
          if (found) onDetect(found);
        };
        field.addEventListener("change", listener);
        return () => field.removeEventListener("change", listener);
      }}
    />
  );
}
