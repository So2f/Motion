import { format, subDays } from "date-fns";
import {
  createApplication,
  updateApplication,
  type Application,
  type ApplicationInput,
  type NewApplicationInput,
  type Progress,
} from "@/domain/application";

type DemoItem = Pick<ApplicationInput, "jobTitle" | "company"> &
  Partial<ApplicationInput> & {
    daysAgo: number;
    /** Progress made after creation, each step dated in days before today. */
    history?: (Progress & { daysAgo: number })[];
  };

// Every application and event below is fictional. Real companies appear only to show how Motion
// displays them: none of them is a customer, a partner or an endorser, and none of these jobs is a
// real vacancy. Fictional companies show the initials used when no logo is known.
const ITEMS: DemoItem[] = [
  {
    jobTitle: "Frontend Engineer",
    company: "Spotify",
    companyWebsite: "https://www.spotify.com",
    source: "linkedin",
    daysAgo: 2,
    stage: "applied",
    priority: "high",
  },
  {
    jobTitle: "Responsable de rayon",
    company: "Decathlon",
    source: "hellowork",
    daysAgo: 1,
    stage: "saved",
    priority: "medium",
    notes: "Mettre en avant l'expérience en magasin.",
  },
  {
    jobTitle: "Product Designer",
    company: "Alan",
    source: "welcome_to_the_jungle",
    daysAgo: 12,
    stage: "applied",
    priority: "high",
    salary: 52000,
    history: [{ stage: "interview", outcome: null, daysAgo: 3 }],
  },
  {
    jobTitle: "Frontend Developer",
    company: "Vercel",
    companyWebsite: "https://vercel.com",
    source: "career_site",
    daysAgo: 9,
    stage: "applied",
    recruiter: "Camille (personnage fictif)",
    history: [{ stage: "in_progress", outcome: null, daysAgo: 4 }],
  },
  {
    jobTitle: "Game Designer",
    company: "Ubisoft",
    companyWebsite: "https://www.ubisoft.com",
    source: "linkedin",
    daysAgo: 15,
    stage: "applied",
    priority: "high",
    notes: "Préparer une présentation de niveau.",
    history: [
      { stage: "in_progress", outcome: null, daysAgo: 10 },
      { stage: "interview", outcome: null, daysAgo: 3 },
    ],
  },
  {
    jobTitle: "Software Engineer",
    company: "Doctolib",
    source: "indeed",
    daysAgo: 26,
    stage: "applied",
    priority: "high",
    salary: 58000,
    history: [
      { stage: "interview", outcome: null, daysAgo: 12 },
      { stage: "offer", outcome: null, daysAgo: 1 },
    ],
  },
  {
    jobTitle: "Product Manager",
    company: "Back Market",
    source: "career_site",
    daysAgo: 20,
    stage: "applied",
    priority: "low",
    history: [{ stage: "applied", outcome: "rejected", daysAgo: 6 }],
  },
  {
    jobTitle: "Chef·fe de projet",
    company: "Maison Pivoine",
    source: "referral",
    daysAgo: 6,
    stage: "applied",
  },
  {
    jobTitle: "Architecte d'intérieur",
    company: "Atelier Nacelle",
    source: "glassdoor",
    daysAgo: 18,
    stage: "applied",
    history: [{ stage: "in_progress", outcome: null, daysAgo: 5 }],
  },
  // The demo mailbox writes to these two: keep them, and keep them fictional.
  {
    jobTitle: "Ingénieur·e front-end",
    company: "Brumaire Labs",
    source: "welcome_to_the_jungle",
    daysAgo: 2,
    stage: "applied",
  },
  {
    jobTitle: "Développeur·se full-stack",
    company: "Coquelicot Santé",
    source: "indeed",
    daysAgo: 12,
    stage: "applied",
    priority: "high",
    salary: 48000,
  },
  {
    jobTitle: "Juriste",
    company: "Cabinet Sorbier",
    source: "apec",
    daysAgo: 3,
    stage: "saved",
    priority: "low",
  },
];

export function createDemoApplications(now: Date): Application[] {
  let nextId = 0;
  const newId = () => `demo-${nextId++}`;

  return ITEMS.map(({ daysAgo, history = [], ...fields }, position) => {
    const input: NewApplicationInput = {
      stage: "saved",
      outcome: null,
      appliedOn:
        fields.stage === "saved"
          ? null
          : format(subDays(now, daysAgo), "yyyy-MM-dd"),
      jobUrl: null,
      salary: null,
      recruiter: null,
      notes: null,
      priority: "medium",
      ...fields,
    };
    const created = createApplication(input, position, {
      now: subDays(now, daysAgo),
      newId,
    });
    return history.reduce(
      (application, { daysAgo: stepDaysAgo, ...progress }) =>
        updateApplication(application, progress, {
          now: subDays(now, stepDaysAgo),
          newId,
        }),
      created,
    );
  });
}
