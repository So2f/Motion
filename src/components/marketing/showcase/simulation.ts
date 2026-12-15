import type { Priority, Stage } from "@/domain/application";
import type { ApplicationSource } from "@/domain/application-source";

/**
 * The job search played by the showcase on the public website. Every application and event is
 * invented: it reads no real application and calls no service. Real companies appear only to show
 * how Motion displays them.
 *
 * Applications only move forward. New ones arrive as older offers leave, so the simulation can run
 * for as long as the visitor stays, without ever resetting the board.
 */

type Profile = {
  jobTitle: string;
  company: string;
  /** Official website, for companies whose mark Motion bundles. */
  website?: string;
  priority: Priority;
  source: ApplicationSource;
};

// Real companies alternate with fictional ones, which show the initials used when no logo is known.
// The jobs and every event are invented. Titles stay on one line: every card has the same height.
const PROFILES: Profile[] = [
  {
    jobTitle: "Chef·fe de projet",
    company: "Maison Pivoine",
    priority: "high",
    source: "linkedin",
  },
  {
    jobTitle: "Frontend Engineer",
    company: "Spotify",
    website: "https://www.spotify.com",
    priority: "high",
    source: "linkedin",
  },
  {
    jobTitle: "Juriste",
    company: "Cabinet Sorbier",
    priority: "low",
    source: "apec",
  },
  {
    jobTitle: "Software Engineer",
    company: "Doctolib",
    priority: "high",
    source: "indeed",
  },
  {
    jobTitle: "Architecte",
    company: "Atelier Nacelle",
    priority: "medium",
    source: "career_site",
  },
  {
    jobTitle: "Product Designer",
    company: "Alan",
    priority: "high",
    source: "welcome_to_the_jungle",
  },
  {
    jobTitle: "UX designer",
    company: "Studio Mirabelle",
    priority: "high",
    source: "welcome_to_the_jungle",
  },
  {
    jobTitle: "Responsable de rayon",
    company: "Decathlon",
    priority: "medium",
    source: "hellowork",
  },
  {
    jobTitle: "Infirmier·ère",
    company: "Clinique Tilleul",
    priority: "high",
    source: "france_travail",
  },
  {
    jobTitle: "Frontend Developer",
    company: "Vercel",
    website: "https://vercel.com",
    priority: "medium",
    source: "career_site",
  },
  {
    jobTitle: "Libraire",
    company: "Lisière",
    priority: "medium",
    source: "referral",
  },
  {
    jobTitle: "Game Designer",
    company: "Ubisoft",
    website: "https://www.ubisoft.com",
    priority: "high",
    source: "linkedin",
  },
  {
    jobTitle: "Acheteur·se",
    company: "Grand Pavois",
    priority: "low",
    source: "agency",
  },
  {
    jobTitle: "Product Manager",
    company: "Back Market",
    priority: "medium",
    source: "career_site",
  },
  {
    jobTitle: "Journaliste",
    company: "La Dérive",
    priority: "high",
    source: "email",
  },
  {
    jobTitle: "Formateur·rice",
    company: "École Vasarel",
    priority: "low",
    source: "jobteaser",
  },
];

export type SimulatedApplication = Profile & {
  id: number;
  stage: Stage;
  /** Simulated days since the start, when the application was sent. Null until it is. */
  sentOn: number | null;
  /** The older the value, the sooner the application moves on. */
  movedAt: number;
  leaving: boolean;
};

export type EventKind =
  "saved" | "detected" | "sent" | "reply" | "interview" | "offer";

type Step = { kind: EventKind; from: Stage | null; to: Stage };

/**
 * Two different rounds, played in turn. Over a round, each column receives as many applications as
 * it gives, which keeps the board between one and three cards per column without any randomness.
 */
const STEPS: Step[] = [
  { kind: "interview", from: "applied", to: "interview" },
  { kind: "detected", from: null, to: "applied" },
  { kind: "reply", from: "applied", to: "in_progress" },
  { kind: "offer", from: "interview", to: "offer" },
  { kind: "sent", from: "saved", to: "applied" },
  { kind: "saved", from: null, to: "saved" },
  { kind: "interview", from: "in_progress", to: "interview" },
  { kind: "offer", from: "interview", to: "offer" },

  { kind: "reply", from: "applied", to: "in_progress" },
  { kind: "interview", from: "in_progress", to: "interview" },
  { kind: "detected", from: null, to: "applied" },
  { kind: "saved", from: null, to: "saved" },
  { kind: "offer", from: "interview", to: "offer" },
  { kind: "interview", from: "applied", to: "interview" },
  { kind: "sent", from: "saved", to: "applied" },
  { kind: "offer", from: "interview", to: "offer" },
];

/** An event plays in this order, then the board rests until the next one. */
const PHASES = [
  "rest",
  "received",
  "analysing",
  "extracted",
  "updated",
] as const;
export type Phase = (typeof PHASES)[number];

const DURATIONS: Record<Exclude<Phase, "rest">, number> = {
  received: 700,
  analysing: 800,
  // The card is highlighted from here to the end of the event: 2 seconds.
  extracted: 700,
  updated: 1300,
};
const FIRST_REST = 1800;
// Between events, the board rests from 4 to 7 seconds, never twice the same in a row.
const RESTS = [4200, 5600, 4600, 6400, 5000, 7000, 4400];

export type SimulationEvent = Step & {
  applicationId: number;
  company: string;
  website?: string;
};

export type Simulation = {
  /** Most recently moved first, which is also the order inside a column. */
  applications: SimulatedApplication[];
  phase: Phase;
  /** The event being played, or the last one while the board rests. */
  event: SimulationEvent | null;
  /** How many events have started. */
  count: number;
  nextId: number;
  day: number;
};

const INITIAL_STAGES: [Stage, number | null][] = [
  ["applied", -7],
  ["applied", -4],
  ["applied", -1],
  ["in_progress", -10],
  ["interview", -15],
  ["offer", -24],
  ["saved", null],
];

export const INITIAL_SIMULATION: Simulation = {
  applications: INITIAL_STAGES.map(([stage, sentOn], id) => ({
    ...PROFILES[id],
    id,
    stage,
    sentOn,
    movedAt: id - INITIAL_STAGES.length,
    leaving: false,
  })),
  phase: "rest",
  event: null,
  count: 0,
  nextId: INITIAL_STAGES.length,
  day: 0,
};

/** How long the current phase lasts, in milliseconds. */
export function phaseDuration({ phase, count }: Simulation): number {
  if (phase !== "rest") return DURATIONS[phase];
  return count === 0 ? FIRST_REST : RESTS[count % RESTS.length];
}

/** Moves to the next phase. The only way the simulation changes. */
export function advance(state: Simulation): Simulation {
  const phase = PHASES[(PHASES.indexOf(state.phase) + 1) % PHASES.length];
  if (phase === "received") return { ...startEvent(state), phase };
  if (phase === "updated") return { ...applyEvent(state), phase };
  if (phase === "analysing") {
    return {
      ...state,
      phase,
      applications: state.applications.filter((a) => !a.leaving),
    };
  }
  return { ...state, phase };
}

function startEvent(state: Simulation): Simulation {
  const step = STEPS[state.count % STEPS.length];
  const waiting = state.applications.filter((a) => a.stage === step.from);
  const oldest = waiting.sort((a, b) => a.movedAt - b.movedAt)[0];
  const applicationId = oldest?.id ?? state.nextId;
  const { company, website } = oldest ?? PROFILES[state.nextId % PROFILES.length];
  // A second offer pushes the first one out, before the next event.
  const offers = state.applications.filter((a) => a.stage === "offer");
  const expired = offers.length > 1 ? offers.at(-1)?.id : undefined;
  return {
    ...state,
    event: { ...step, applicationId, company, website },
    count: state.count + 1,
    day: state.day + 2,
    applications: state.applications.map((a) =>
      a.id === expired ? { ...a, leaving: true } : a,
    ),
  };
}

function applyEvent(state: Simulation): Simulation {
  const { event, day, count } = state;
  if (!event) return state;
  const current = state.applications.find((a) => a.id === event.applicationId);
  const updated: SimulatedApplication = {
    ...(current ?? {
      ...PROFILES[event.applicationId % PROFILES.length],
      leaving: false,
    }),
    id: event.applicationId,
    stage: event.to,
    sentOn: current?.sentOn ?? (event.to === "saved" ? null : day),
    movedAt: count,
  };
  return {
    ...state,
    nextId: current ? state.nextId : state.nextId + 1,
    applications: [updated, ...state.applications.filter((a) => a !== current)],
  };
}
