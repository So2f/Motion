import type { Outcome, Stage } from "@/domain/application";
import type { ApplicationSource } from "@/domain/application-source";

/** Where an application stands, as Motion shows it: its stage, or how it ended. */
export type SyncStatus = { stage: Stage; outcome?: Outcome };

/**
 * Emails explained by the Motion Sync section. They are invented: none of these companies sent
 * them, and none of these jobs is a real vacancy. The employer and the platform where the candidate
 * applied are kept apart, because they often differ.
 */
export type SyncScenario = {
  company: string;
  /** Official website, for companies whose mark Motion bundles. */
  website?: string;
  team: string;
  receivedAt: string;
  subject: string;
  excerpt: string;
  jobTitle: string;
  source: ApplicationSource;
  /** Null when the email reveals a new application. */
  from: SyncStatus | null;
  to: SyncStatus;
  /** What the user would read in the notification. */
  notice: string;
};

export const SYNC_SCENARIOS: SyncScenario[] = [
  {
    company: "Spotify",
    website: "https://www.spotify.com",
    team: "Équipe recrutement",
    receivedAt: "09:12",
    subject: "Confirmation de votre candidature",
    excerpt:
      "Bonjour, nous avons bien reçu votre candidature au poste de Frontend Engineer.",
    jobTitle: "Frontend Engineer",
    source: "linkedin",
    from: null,
    to: { stage: "applied" },
    notice: "Nouvelle candidature détectée",
  },
  {
    company: "Alan",
    team: "Équipe design",
    receivedAt: "11:40",
    subject: "Rencontrons-nous !",
    excerpt:
      "Votre profil nous intéresse. Seriez-vous disponible jeudi pour un premier échange ?",
    jobTitle: "Product Designer",
    source: "welcome_to_the_jungle",
    from: { stage: "applied" },
    to: { stage: "interview" },
    notice: "Entretien détecté",
  },
  {
    company: "Doctolib",
    team: "Talent Acquisition",
    receivedAt: "14:05",
    subject: "Proposition d’embauche",
    excerpt:
      "Nous sommes ravis de vous proposer de rejoindre notre équipe.",
    jobTitle: "Software Engineer",
    source: "indeed",
    from: { stage: "interview" },
    to: { stage: "offer" },
    notice: "Offre détectée",
  },
  {
    company: "Vercel",
    website: "https://vercel.com",
    team: "Recruiting",
    receivedAt: "17:28",
    subject: "Suite à votre candidature",
    excerpt:
      "Nous vous remercions pour votre intérêt. Nous ne donnerons malheureusement pas suite à votre candidature.",
    jobTitle: "Frontend Developer",
    source: "career_site",
    from: { stage: "in_progress" },
    to: { stage: "in_progress", outcome: "rejected" },
    notice: "Réponse détectée",
  },
];

/** One email is explained in this order, then the scene fades out for the next one. */
export const SYNC_PHASES = [
  "email",
  "reading",
  "extracting",
  "updated",
  "highlight",
  "hold",
  "rest",
] as const;
export type SyncPhase = (typeof SYNC_PHASES)[number];

/** 7 seconds per email: 0.8 s to arrive, 1.7 s to read, the result, then time to read it. */
export const SYNC_DURATIONS: Record<SyncPhase, number> = {
  email: 800,
  reading: 700,
  extracting: 1000,
  updated: 800,
  highlight: 500,
  hold: 2700,
  rest: 500,
};

export type SyncState = { scenario: number; phase: SyncPhase };

/** Any other scenario, so the same email never plays twice in a row. `random` is in [0, 1). */
export function nextScenario(current: number, random: number): number {
  const others = SYNC_SCENARIOS.length - 1;
  return (current + 1 + Math.floor(random * others)) % SYNC_SCENARIOS.length;
}

export function advanceSync(
  { scenario, phase }: SyncState,
  random: number,
): SyncState {
  if (phase === "rest") {
    return { scenario: nextScenario(scenario, random), phase: "email" };
  }
  return { scenario, phase: SYNC_PHASES[SYNC_PHASES.indexOf(phase) + 1] };
}

/** Whether the explanation has reached `step`. */
export const reached = (phase: SyncPhase, step: SyncPhase) =>
  SYNC_PHASES.indexOf(phase) >= SYNC_PHASES.indexOf(step);
