import { format, subDays } from "date-fns";
import {
  createApplication,
  updateApplication,
  type Application,
  type ApplicationInput,
  type Progress,
} from "@/domain/application";

type DemoItem = Pick<ApplicationInput, "jobTitle" | "company"> &
  Partial<ApplicationInput> & {
    daysAgo: number;
    /** Progress made after creation, each step dated in days before today. */
    history?: (Progress & { daysAgo: number })[];
  };

// Every company and person below is fictional.
const ITEMS: DemoItem[] = [
  {
    jobTitle: "Développeur·se React",
    company: "Atelier Nacelle",
    daysAgo: 1,
    stage: "saved",
    priority: "high",
    notes: "Adapter le portfolio avant d'envoyer.",
  },
  { jobTitle: "Ingénieur·e front-end", company: "Brumaire Labs", daysAgo: 2, stage: "applied" },
  {
    jobTitle: "Développeur·se full-stack",
    company: "Coquelicot Santé",
    daysAgo: 12,
    stage: "applied",
    priority: "high",
    salary: 48000,
  },
  {
    jobTitle: "Développeur·se TypeScript",
    company: "Maison Pivoine",
    daysAgo: 9,
    stage: "applied",
    recruiter: "Camille (personnage fictif)",
    history: [{ stage: "in_progress", outcome: null, daysAgo: 4 }],
  },
  {
    jobTitle: "Lead front-end",
    company: "Studio Mirabelle",
    daysAgo: 15,
    stage: "applied",
    priority: "high",
    salary: 58000,
    notes: "Préparer l'exercice de live coding.",
    history: [
      { stage: "in_progress", outcome: null, daysAgo: 10 },
      { stage: "interview", outcome: null, daysAgo: 3 },
    ],
  },
  {
    jobTitle: "Développeur·se web",
    company: "Phare & Compagnie",
    daysAgo: 20,
    stage: "applied",
    priority: "low",
    history: [{ stage: "applied", outcome: "rejected", daysAgo: 6 }],
  },
];

export function createDemoApplications(now: Date): Application[] {
  let nextId = 0;
  const newId = () => `demo-${nextId++}`;

  return ITEMS.map(({ daysAgo, history = [], ...fields }, position) => {
    const input: ApplicationInput = {
      stage: "saved",
      outcome: null,
      appliedOn: fields.stage === "saved" ? null : format(subDays(now, daysAgo), "yyyy-MM-dd"),
      jobUrl: null,
      salary: null,
      recruiter: null,
      notes: null,
      priority: "medium",
      ...fields,
    };
    const created = createApplication(input, position, { now: subDays(now, daysAgo), newId });
    return history.reduce(
      (application, { daysAgo: stepDaysAgo, ...progress }) =>
        updateApplication(application, progress, { now: subDays(now, stepDaysAgo), newId }),
      created,
    );
  });
}
