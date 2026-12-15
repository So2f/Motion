import { subDays } from "date-fns";
import type { Email } from "@/extraction/email";
import type { Mailbox } from "@/ingestion/mailbox";
import { SAMPLE_EMAILS } from "./sample-emails";

/** Fictional emails, newest first. They follow the applications in `demo-applications.ts`. */
const EMAILS: { daysAgo: number; email: Email }[] = [
  { daysAgo: 0, email: SAMPLE_EMAILS[1].email },
  { daysAgo: 0, email: SAMPLE_EMAILS[3].email },
  { daysAgo: 1, email: SAMPLE_EMAILS[2].email },
  {
    daysAgo: 2,
    email: {
      from: "Verger Numérique <rh@verger-numerique.example>",
      subject: "Votre candidature est en cours d'examen",
      body: "Bonjour,\n\nNous vous informons que votre candidature est en cours d'examen par notre équipe.\n\nVerger Numérique",
    },
  },
  {
    daysAgo: 3,
    email: {
      from: "Quai Nord Recrutement <recrutement@quai-nord.example>",
      subject: "Invitation à un entretien",
      body: "Bonjour,\n\nNous vous invitons à un entretien en visio pour le poste de Développeur Next.js.\n\nQuai Nord",
    },
  },
  {
    daysAgo: 8,
    email: {
      from: "Boutique Pivoine <boutique@pivoine.example>",
      subject: "Votre commande est confirmée",
      body: "Bonjour,\n\nNous avons bien reçu votre commande n° 4821.",
    },
  },
  { daysAgo: 11, email: SAMPLE_EMAILS[0].email },
  {
    daysAgo: 14,
    email: {
      from: "Harbor Lane <no-reply@greenhouse.example>",
      subject: "Thank you for applying to Harbor Lane",
      body: "Hi,\n\nThank you for applying for the Frontend Engineer position at Harbor Lane. We have received your application.\n\nHarbor Lane",
    },
  },
];

export function createDemoMailbox(now: Date): Mailbox {
  const pause = () => new Promise((resolve) => setTimeout(resolve, 200));
  return {
    search: async () => ({
      ids: EMAILS.map((_, index) => String(index)),
      truncated: false,
    }),
    readHeader: async (id) => {
      await pause();
      const { subject, body } = EMAILS[Number(id)].email;
      return { subject, snippet: body.slice(0, 100) };
    },
    readMessage: async (id) => {
      const { daysAgo, email } = EMAILS[Number(id)];
      return { email, receivedAt: subDays(now, daysAgo) };
    },
  };
}
