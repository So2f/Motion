"use client";

import {
  ArrowRight,
  Check,
  LoaderCircle,
  Mail,
  Pause,
  Play,
} from "lucide-react";
import { useEffect, useReducer, useRef, useState, type ReactNode } from "react";
import {
  ApplicationSourceIcon,
  ApplicationSourceLabel,
} from "@/components/identity/application-source";
import { CompanyLogo } from "@/components/identity/company-logo";
import { OUTCOME_LABELS, SOURCE_LABELS, STAGE_LABELS } from "@/lib/labels";
import { COLUMN_STYLES, OUTCOME_STYLES } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { useInView } from "../use-in-view";
import {
  SYNC_DURATIONS,
  SYNC_SCENARIOS,
  advanceSync,
  reached,
  type SyncPhase,
  type SyncScenario,
  type SyncState,
  type SyncStatus,
} from "./sync-scenarios";

type Action =
  | { type: "advance"; random: number }
  | { type: "show"; scenario: number; complete: boolean };

function reduce(state: SyncState, action: Action): SyncState {
  if (action.type === "advance") return advanceSync(state, action.random);
  return {
    scenario: action.scenario,
    phase: action.complete ? "hold" : "email",
  };
}

/**
 * How an email becomes an update, step by step. It explains the mechanism the hero only shows the
 * result of. Same rules as the hero: one timer, stops out of view, never starts by itself with
 * reduced motion.
 */
export function SyncWorkflow() {
  const ref = useRef<HTMLDivElement>(null);
  const [state, dispatch] = useReducer(reduce, { scenario: 0, phase: "email" });
  const [paused, setPaused] = useState(false);
  const visible = useInView(ref, 0.3);
  const playing = visible && !paused;

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPaused(true);
    dispatch({ type: "show", scenario: 0, complete: true });
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => dispatch({ type: "advance", random: Math.random() }),
      SYNC_DURATIONS[state.phase],
    );
    return () => clearTimeout(timer);
  }, [playing, state]);

  const scenario = SYNC_SCENARIOS[state.scenario];
  const ControlIcon = paused ? Play : Pause;

  return (
    <figure className="min-w-0">
      <div
        ref={ref}
        data-playing={playing}
        className="rounded-3xl border border-[#26322d] bg-[#151f1b] p-3 sm:p-5"
      >
        <div
          role="img"
          aria-label={`Illustration avec un email inventé : ${scenario.company} écrit au sujet du poste de ${scenario.jobTitle}. Motion en extrait l’employeur, le poste, l’étape et la source, puis la candidature passe ${scenario.from ? `de « ${statusLabel(scenario.from)} » ` : ""}à « ${statusLabel(scenario.to)} ».`}
        >
          <div
            aria-hidden
            key={state.scenario}
            data-leaving={state.phase === "rest" || undefined}
            className="sync-scene font-(family-name:--font-inter) select-none"
          >
            <Step
              number={1}
              label="Un email arrive dans Gmail"
              active={state.phase === "email"}
            >
              <EmailCard scenario={scenario} />
            </Step>
            <Connector filled={reached(state.phase, "reading")} />
            <Step
              number={2}
              label="Motion repère les informations utiles"
              active={state.phase === "reading" || state.phase === "extracting"}
            >
              <ExtractionCard scenario={scenario} phase={state.phase} />
            </Step>
            <Connector filled={reached(state.phase, "updated")} />
            <Step
              number={3}
              label="Votre candidature évolue dans Motion"
              active={reached(state.phase, "updated") && state.phase !== "rest"}
            >
              <ResultCard scenario={scenario} phase={state.phase} />
            </Step>
          </div>
        </div>
      </div>
      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13px] text-[#a1a1aa]">
        <span>Emails inventés, à titre d’illustration.</span>
        <span className="flex items-center gap-1">
          {SYNC_SCENARIOS.map(({ company }, index) => (
            <button
              key={company}
              type="button"
              aria-label={`Voir l’exemple ${index + 1} : ${company}`}
              aria-current={index === state.scenario || undefined}
              onClick={() =>
                dispatch({ type: "show", scenario: index, complete: paused })
              }
              className="group flex size-6 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-[#5eead4] focus-visible:outline-none"
            >
              <span
                className={cn(
                  "size-1.5 rounded-full transition-[background-color,width] duration-200",
                  index === state.scenario
                    ? "w-4 bg-[#5eead4]"
                    : "bg-[#52525b] group-hover:bg-[#a1a1aa]",
                )}
              />
            </button>
          ))}
        </span>
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 font-medium transition-colors hover:text-[#f5f5f4] focus-visible:ring-2 focus-visible:ring-[#5eead4] focus-visible:outline-none"
        >
          <ControlIcon aria-hidden className="size-3.5" />
          {paused ? "Lancer l’animation" : "Mettre en pause"}
        </button>
      </figcaption>
    </figure>
  );
}

function Step({
  number,
  label,
  active,
  children,
}: {
  number: number;
  label: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <p
        className={cn(
          "mb-2 flex items-center gap-2 text-xs font-medium transition-colors duration-500",
          active ? "text-[#5eead4]" : "text-[#a1a1aa]",
        )}
      >
        <span
          className={cn(
            "flex size-5 items-center justify-center rounded-full border text-[11px] tabular-nums transition-colors duration-500",
            active ? "border-[#5eead4]/60 bg-[#5eead4]/10" : "border-[#303b35]",
          )}
        >
          {number}
        </span>
        {label}
      </p>
      {children}
    </div>
  );
}

function Connector({ filled }: { filled: boolean }) {
  return (
    <div className="ml-2.5 h-6 w-px overflow-hidden bg-[#303b35]">
      <div
        data-filled={filled || undefined}
        className="sync-line h-full w-full bg-[#5eead4]"
      />
    </div>
  );
}

const panel = "rounded-2xl border border-[#2a3631] bg-[#1b2622] p-3.5 sm:p-4";

function EmailCard({
  scenario: { company, website, team, receivedAt, subject, excerpt },
}: {
  scenario: SyncScenario;
}) {
  return (
    <div className={panel}>
      <div className="flex items-center justify-between gap-3 text-xs text-[#a1a1aa]">
        {/* Google does not allow its product icons without its approval: the name is enough. */}
        <span className="flex items-center gap-1.5">
          <Mail className="size-3.5" /> Boîte de réception Gmail
        </span>
        <span className="tabular-nums">{receivedAt}</span>
      </div>
      <div className="mt-3 flex gap-3">
        <CompanyLogo name={company} website={website} size={36} />
        <div className="min-w-0">
          <p className="truncate text-sm text-[#f5f5f4]">
            <span className="font-semibold">{company}</span>
            <span className="text-[#a1a1aa]"> · {team}</span>
          </p>
          <p className="mt-0.5 truncate text-sm font-medium text-[#f5f5f4]">
            {subject}
          </p>
          <p className="mt-1 line-clamp-3 min-h-15 text-[13px] leading-5 text-[#a1a1aa]">
            {excerpt}
          </p>
        </div>
      </div>
    </div>
  );
}

function ExtractionCard({
  scenario,
  phase,
}: {
  scenario: SyncScenario;
  phase: SyncPhase;
}) {
  const shown = reached(phase, "extracting");
  const fields: { label: string; value: ReactNode }[] = [
    {
      label: "Employeur",
      value: (
        <span className="flex min-w-0 items-center gap-1.5">
          <CompanyLogo
            name={scenario.company}
            website={scenario.website}
            size={16}
          />
          <span className="truncate">{scenario.company}</span>
        </span>
      ),
    },
    {
      label: "Poste",
      value: <span className="truncate">{scenario.jobTitle}</span>,
    },
    { label: "Étape", value: <StatusBadge status={scenario.to} /> },
    {
      label: "Source",
      value: (
        <span className="flex min-w-0 items-center gap-1.5">
          <ApplicationSourceIcon
            source={scenario.source}
            className="text-[#d4d4d8]"
          />
          <span className="truncate">{SOURCE_LABELS[scenario.source]}</span>
        </span>
      ),
    },
  ];
  return (
    <div className={panel}>
      <dl className="grid grid-cols-[5.5rem_1fr] items-center gap-x-3 gap-y-2.5 text-sm text-[#f5f5f4]">
        {fields.map(({ label, value }, index) => (
          <div key={label} className="contents">
            <dt className="text-xs text-[#a1a1aa]">{label}</dt>
            <dd className="flex h-6 min-w-0 items-center">
              {shown ? (
                <span
                  className="sync-reveal flex min-w-0 items-center"
                  style={{ animationDelay: `${index * 220}ms` }}
                >
                  {value}
                </span>
              ) : (
                <span
                  className={cn(
                    "h-2 rounded-full bg-[#2a3631]",
                    index % 2 ? "w-20" : "w-28",
                    phase === "reading" && "sync-pulse",
                  )}
                />
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 flex h-4 items-center gap-1.5 border-t border-[#2a3631] pt-3 text-xs text-[#a1a1aa]">
        {phase === "reading" ? (
          <>
            <LoaderCircle className="sync-spinner size-3.5 text-[#5eead4]" />{" "}
            Lecture de l’email
          </>
        ) : shown ? (
          <>
            <Check className="size-3.5 text-[#5eead4]" /> Informations
            extraites
          </>
        ) : (
          "En attente d’un email de recrutement"
        )}
      </p>
    </div>
  );
}

/** The application as it appears in Motion: a light card, like on the board. */
function ResultCard({
  scenario,
  phase,
}: {
  scenario: SyncScenario;
  phase: SyncPhase;
}) {
  const { company, website, jobTitle, source, from, to, notice } = scenario;
  const updated = reached(phase, "updated");
  const highlighted = phase === "highlight";
  return (
    <div
      className={cn(
        "rounded-2xl border bg-white p-3.5 transition-[border-color,box-shadow] duration-500 sm:p-4",
        highlighted
          ? "border-[#5eead4] shadow-[0_0_0_6px_rgb(94_234_212/0.18)]"
          : updated
            ? "border-[#5eead4]/70 shadow-[0_0_0_3px_rgb(94_234_212/0.10)]"
            : "border-transparent",
      )}
    >
      <p
        className={cn(
          "mb-3 flex h-5 items-center gap-1.5 text-xs font-medium text-teal-800 transition-opacity duration-300",
          updated ? "opacity-100" : "opacity-0",
        )}
      >
        <span className="flex size-4 items-center justify-center rounded-full bg-teal-100">
          <Check className="size-3" />
        </span>
        {notice}
      </p>
      <div className="flex items-start gap-3">
        <CompanyLogo name={company} website={website} size={34} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900">
            {jobTitle}
          </p>
          <p className="truncate text-xs text-gray-500">{company}</p>
          <ApplicationSourceLabel
            source={source}
            className="mt-1.5 flex text-xs text-gray-500"
          />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-gray-100 pt-3">
        {from ? (
          <StatusBadge status={from} muted={updated} />
        ) : (
          <span className="text-xs text-gray-500">Nouvelle candidature</span>
        )}
        <ArrowRight className="size-3.5 text-gray-400" />
        {updated ? (
          <span key="to" className="sync-reveal">
            <StatusBadge status={to} />
          </span>
        ) : (
          <span className="h-5 w-24 rounded-md border border-dashed border-gray-300" />
        )}
      </div>
    </div>
  );
}

function statusLabel({ stage, outcome }: SyncStatus): string {
  return outcome ? OUTCOME_LABELS[outcome] : STAGE_LABELS[stage];
}

function StatusBadge({
  status,
  muted = false,
}: {
  status: SyncStatus;
  muted?: boolean;
}) {
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        status.outcome
          ? OUTCOME_STYLES[status.outcome]
          : COLUMN_STYLES[status.stage].badge,
        muted && "opacity-60",
      )}
    >
      {statusLabel(status)}
    </span>
  );
}
