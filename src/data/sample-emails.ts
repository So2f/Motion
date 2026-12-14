import type { Email } from "@/extraction/email";

/** Fictional emails for the demo. Some are about the applications in `demo-applications.ts`. */
export const SAMPLE_EMAILS: { label: string; email: Email }[] = [
  {
    label: "Confirmation",
    email: {
      from: "Quai Nord Recrutement <recrutement@quai-nord.example>",
      subject: "Votre candidature au poste de Développeur Next.js",
      body: "Bonjour,\n\nNous avons bien reçu votre candidature au poste de Développeur Next.js (H/F) et nous vous en remercions.\n\nSi votre profil correspond, nous vous contacterons pour un entretien.\n\nL'équipe Quai Nord",
    },
  },
  {
    label: "Entretien",
    email: {
      from: "Léa de Brumaire Labs <lea@brumaire-labs.example>",
      subject: "Invitation à un entretien",
      body: "Bonjour,\n\nVotre parcours nous a plu. Nous vous invitons à un entretien en visio pour le poste d'Ingénieur front-end, jeudi à 14h.\n\nLéa",
    },
  },
  {
    label: "Refus",
    email: {
      from: "Coquelicot Santé <no-reply@coquelicot-sante.example>",
      subject: "Réponse à votre candidature",
      body: "Bonjour,\n\nMerci pour l'intérêt porté à notre entreprise. Après étude de votre candidature au poste de Développeur full-stack, nous avons décidé de poursuivre avec d'autres candidats.\n\nCoquelicot Santé",
    },
  },
  {
    label: "Alerte emploi",
    email: {
      from: "JobBoard <alertes@jobboard.example>",
      subject: "12 nouvelles offres pour « développeur react »",
      body: "Votre alerte emploi du jour\n\nDéveloppeur React chez Studio Mirabelle\nPostulez dès maintenant",
    },
  },
];
