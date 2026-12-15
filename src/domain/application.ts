import { format } from "date-fns";
import { z } from "zod";
import { APPLICATION_SOURCES } from "./application-source";
import { normalize } from "./text";

export const STAGES = [
  "saved",
  "applied",
  "in_progress",
  "interview",
  "offer",
] as const;
export const OUTCOMES = ["accepted", "rejected", "withdrawn"] as const;
export const PRIORITIES = ["low", "medium", "high"] as const;

export type Stage = (typeof STAGES)[number];
export type Outcome = (typeof OUTCOMES)[number];
export type Priority = (typeof PRIORITIES)[number];

const stageSchema = z.enum(STAGES);
const outcomeSchema = z.enum(OUTCOMES);

/**
 * Progress is always the full (stage, outcome) pair before and after the change,
 * so any event can be read, or undone, without replaying the ones before it.
 */
const progressSchema = z.object({
  stage: stageSchema,
  outcome: outcomeSchema.nullable(),
});
export type Progress = z.infer<typeof progressSchema>;

const eventBase = {
  id: z.string().min(1),
  occurredAt: z.iso.datetime(),
  source: z.enum(["manual", "email"]),
};

const applicationEventSchema = z.discriminatedUnion("type", [
  z.object({ ...eventBase, type: z.literal("created"), to: progressSchema }),
  z.object({
    ...eventBase,
    type: z.literal("progress_changed"),
    from: progressSchema,
    to: progressSchema,
  }),
]);
export type ApplicationEvent = z.infer<typeof applicationEventSchema>;

// Only http(s): the URL is rendered as a link, so `javascript:` must never get through.
const httpUrl = z.url({ protocol: /^https?$/, error: "invalid_url" });

export const applicationSchema = z.object({
  id: z.string().min(1),
  jobTitle: z.string().min(1),
  company: z.string().min(1),
  stage: stageSchema,
  /** Set once the application is over. `stage` then keeps how far it went. */
  outcome: outcomeSchema.nullable(),
  /** Calendar day, without time zone. */
  appliedOn: z.iso.date().nullable(),
  jobUrl: httpUrl.nullable(),
  /**
   * Where the candidate applied, set by the user or detected from the posting link. Never inferred
   * from an email sender: a LinkedIn notification is about another employer. Optional because
   * applications saved before it existed have none.
   */
  source: z.enum(APPLICATION_SOURCES).nullish(),
  /** The name of a source the list does not have, when `source` is "other". */
  sourceLabel: z.string().max(80).nullish(),
  /** Official website, given by the user. The only way a company gets its logo. */
  companyWebsite: httpUrl.nullish(),
  /** Gross yearly amount, in euros. */
  salary: z.number().positive().nullable(),
  recruiter: z.string().nullable(),
  notes: z.string().nullable(),
  priority: z.enum(PRIORITIES),
  /** Ascending sort key inside a board column. */
  position: z.number(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  events: z.array(applicationEventSchema).min(1),
});
export type Application = z.infer<typeof applicationSchema>;

/** Error codes, translated by the UI. */
export type InputErrorCode =
  | "required"
  | "too_long"
  | "invalid_url"
  | "invalid_number"
  | "invalid_date"
  | "invalid_option";

const requiredText = z.string().trim().min(1, "required").max(200, "too_long");
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, "too_long")
    .transform((value) => value || null);
const emptyToNull = z
  .string()
  .trim()
  .transform((value) => value || null);

/** Parses raw form values (all strings) into validated application fields. */
export const applicationInputSchema = z.object({
  jobTitle: requiredText,
  company: requiredText,
  stage: z.enum(STAGES, "invalid_option"),
  outcome: emptyToNull.pipe(z.enum(OUTCOMES, "invalid_option").nullable()),
  appliedOn: emptyToNull.pipe(z.iso.date("invalid_date").nullable()),
  jobUrl: emptyToNull.pipe(httpUrl.nullable()),
  source: z
    .string()
    .optional()
    .transform((value) => value?.trim() || null)
    .pipe(z.enum(APPLICATION_SOURCES, "invalid_option").nullable()),
  sourceLabel: z
    .string()
    .optional()
    .transform((value) => value?.trim() || null)
    .pipe(z.string().max(80, "too_long").nullable()),
  // "spotify.com" is accepted as https://spotify.com.
  companyWebsite: z
    .string()
    .optional()
    .transform((value) => {
      const text = value?.trim();
      if (!text) return null;
      return /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
    })
    .pipe(httpUrl.nullable()),
  salary: z
    .string()
    .transform((value) => value.replace(/\s/g, "").replace(",", "."))
    .transform((value) => (value === "" ? null : Number(value)))
    .pipe(z.number("invalid_number").positive("invalid_number").nullable()),
  recruiter: optionalText(200),
  notes: optionalText(5000),
  priority: z.enum(PRIORITIES, "invalid_option"),
});
export type ApplicationFormValues = z.input<typeof applicationInputSchema>;
export type ApplicationInput = z.output<typeof applicationInputSchema>;

type IdentityField = "source" | "sourceLabel" | "companyWebsite";
/** What creating an application needs. Code that knows nothing of the source may leave it out. */
export type NewApplicationInput = Omit<ApplicationInput, IdentityField> &
  Partial<Pick<ApplicationInput, IdentityField>>;

/** Clock and id generator, injected to keep the domain deterministic. */
export type DomainContext = {
  now: Date;
  newId: () => string;
  /** Set when the change comes from an email: its event is dated like the email. */
  email?: { receivedAt: Date };
};

const eventOrigin = ({ now, email }: DomainContext) => ({
  occurredAt: (email?.receivedAt ?? now).toISOString(),
  source: email ? ("email" as const) : ("manual" as const),
});

export function createApplication(
  input: NewApplicationInput,
  position: number,
  context: DomainContext,
): Application {
  const { now, newId } = context;
  const timestamp = now.toISOString();
  return {
    ...input,
    appliedOn: defaultAppliedOn(input, now),
    id: newId(),
    position,
    createdAt: timestamp,
    updatedAt: timestamp,
    events: [
      {
        id: newId(),
        type: "created",
        ...eventOrigin(context),
        to: { stage: input.stage, outcome: input.outcome },
      },
    ],
  };
}

/** Applies changes. A progress change appends an event and never rewrites older ones. */
export function updateApplication(
  application: Application,
  changes: Partial<ApplicationInput> & { position?: number },
  context: DomainContext,
): Application {
  const { now, newId } = context;
  const next: Application = {
    ...application,
    ...changes,
    updatedAt: now.toISOString(),
  };
  const from = { stage: application.stage, outcome: application.outcome };
  const to = { stage: next.stage, outcome: next.outcome };
  if (from.stage === to.stage && from.outcome === to.outcome) return next;

  if (from.stage === "saved") next.appliedOn = defaultAppliedOn(next, now);
  next.events = [
    ...application.events,
    {
      id: newId(),
      type: "progress_changed",
      ...eventOrigin(context),
      from,
      to,
    },
  ];
  return next;
}

/** Marking a job as just applied without a date means today. Later stages stay unknown. */
function defaultAppliedOn(
  { stage, appliedOn }: Pick<Application, "stage" | "appliedOn">,
  now: Date,
): string | null {
  return appliedOn ?? (stage === "applied" ? format(now, "yyyy-MM-dd") : null);
}

export function matchesSearch(
  application: Application,
  query: string,
): boolean {
  const haystack = normalize(
    [
      application.jobTitle,
      application.company,
      application.recruiter,
      application.notes,
    ]
      .filter(Boolean)
      .join(" "),
  );
  return normalize(query)
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

export { normalize };
