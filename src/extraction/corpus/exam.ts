import { about, unrelated, type CorpusCase } from "./case";

// Written before the rules, with other wordings, to see how they generalize.
// Do not adjust a rule because of a case in this file: write new cases instead.
// Every company, person and address is fictional.
export const EXAM_CASES: CorpusCase[] = [
  // Received
  about(
    "received",
    "Ombrelle",
    "Responsable marketing",
    "Ombrelle <recrutement@ombrelle.example>",
    "Merci pour ta candidature !",
    "Salut Noor,\n\nTa candidature pour le poste de Responsable marketing est bien arrivée chez nous. Toute l'équipe Ombrelle te remercie.\n\nOn revient vers toi d'ici deux semaines, que la réponse soit positive ou négative.",
  ),
  about(
    "received",
    "Cobalt Systems",
    "Site Reliability Engineer",
    "Cobalt Systems Hiring Team <no-reply@ashbyhq.example>",
    "Thanks for applying to Cobalt Systems!",
    "Hi Noor,\n\nThanks for applying to our Site Reliability Engineer role. We're excited to learn more about you.\n\nA recruiter will review your application and, should there be a fit, contact you about next steps.\n\nCobalt Systems Hiring Team",
  ),
  about(
    "received",
    "Banque Tournesol",
    "Conseiller clientèle",
    "Banque Tournesol <recrutement@banque-tournesol.example>",
    "Accusé réception - Conseiller clientèle (H/F)",
    "Madame, Monsieur,\n\nNous vous confirmons la bonne réception de votre candidature à l'offre « Conseiller clientèle (H/F) », référence 2026-118.\n\nBanque Tournesol, Direction des ressources humaines",
  ),
  about(
    "received",
    "Pixel Forge",
    "Game Designer",
    "Pixel Forge <jobs@workable.example>",
    "Your application for Game Designer",
    "Hello Noor,\n\nYour application for the Game Designer job was submitted successfully.\n\nGood luck!\nPixel Forge",
  ),
  about(
    "received",
    "Les Ateliers du Port",
    "Menuisier",
    "Les Ateliers du Port <contact@ateliers-du-port.example>",
    "Votre CV",
    "Bonjour,\n\nNous accusons bonne réception de votre CV pour le poste de Menuisier et vous remercions de votre confiance.\n\nLes Ateliers du Port",
  ),
  about(
    "received",
    "Vega Conseil",
    "Consultant data",
    "Welcome to the Jungle <candidatures@wttj.example>",
    "Candidature envoyée à Vega Conseil",
    "Bravo Noor !\n\nVotre candidature pour le poste de Consultant data a bien été transmise à Vega Conseil.\n\nCes offres pourraient vous intéresser\nData Engineer chez Une Autre Boîte",
  ),
  about(
    "received",
    "Mistral Logistique",
    "Responsable d'exploitation",
    "Mistral Logistique <noreply@myworkday.example>",
    "Mistral Logistique : candidature reçue",
    "Bonjour Noor,\n\nNous vous remercions d'avoir déposé votre candidature au poste de Responsable d'exploitation.\n\nVotre dossier sera examiné et vous serez informé de la suite donnée.\n\nCeci est un message automatique.",
  ),
  about(
    "received",
    "Fernway",
    "Junior Accountant",
    "Fernway Careers <careers@fernway.example>",
    "Application received",
    "Dear Noor,\n\nThis is to confirm that we received your application for Junior Accountant.\n\nOnly shortlisted candidates will be invited to interview.\n\nRegards,\nFernway Careers",
  ),
  about(
    "received",
    "Clinique des Hêtres",
    "Infirmier de bloc",
    "Clinique des Hêtres <rh@clinique-hetres.example>",
    "Votre candidature chez Clinique des Hêtres",
    "Bonjour,\n\nVotre candidature en tant qu'Infirmier de bloc a été prise en compte.\n\nSi vous n'avez pas de nouvelles d'ici un mois, c'est que nous n'avons pas pu y donner une suite favorable.\n\nLe service RH",
  ),
  about(
    "received",
    "Solstice",
    null,
    "Solstice Talents <talents@solstice.example>",
    "On a bien reçu ton dossier",
    "Hello Noor,\n\nMerci d'avoir envoyé ta candidature ! Elle est entre les mains de l'équipe.\n\nSolstice",
  ),

  // In progress
  about(
    "in_progress",
    "Ombrelle",
    "Responsable marketing",
    "Inès d'Ombrelle <ines@ombrelle.example>",
    "Des nouvelles de ta candidature",
    "Salut Noor,\n\nBonne nouvelle : ta candidature au poste de Responsable marketing passe à l'étape suivante ! Je te partage une petite étude de cas à préparer.\n\nInès",
  ),
  about(
    "in_progress",
    "Cobalt Systems",
    "Site Reliability Engineer",
    "Cobalt Systems <no-reply@ashbyhq.example>",
    "Coding challenge for Site Reliability Engineer",
    "Hi Noor,\n\nAs part of our process for the Site Reliability Engineer role, please complete this coding challenge by Friday.\n\nCobalt Systems Hiring Team",
  ),
  about(
    "in_progress",
    "Banque Tournesol",
    "Conseiller clientèle",
    "Banque Tournesol <recrutement@banque-tournesol.example>",
    "Votre dossier est présélectionné",
    "Bonjour,\n\nVotre candidature au poste de Conseiller clientèle a été présélectionnée. Elle a été transmise au responsable de l'agence.\n\nBanque Tournesol",
  ),

  // Interview
  about(
    "interview",
    "Vega Conseil",
    "Consultant data",
    "Hugo Martin - Vega Conseil <hugo.martin@vega-conseil.example>",
    "Échange Vega Conseil",
    "Bonjour Noor,\n\nVotre candidature au poste de Consultant data nous intéresse. Pouvons-nous convenir d'un rendez-vous en visioconférence mardi ou mercredi ?\n\nHugo Martin",
  ),
  about(
    "interview",
    "Fernway",
    "Junior Accountant",
    "Fernway Careers <careers@fernway.example>",
    "Interview invitation: Junior Accountant",
    "Dear Noor,\n\nWe are pleased to invite you to meet our finance team on 14 January at 10:00.\n\nFernway Careers",
  ),
  about(
    "interview",
    "Pixel Forge",
    "Game Designer",
    "Tess @ Pixel Forge <tess@pixelforge.example>",
    "Quick call?",
    "Hey Noor,\n\nLoved your portfolio. Could we schedule a 30 minute call to talk about the Game Designer role?\n\nTess",
  ),
  about(
    "interview",
    "Mistral Logistique",
    "Responsable d'exploitation",
    "Mistral Logistique <recrutement@mistral-logistique.example>",
    "Convocation à un entretien de recrutement",
    "Bonjour,\n\nNous avons le plaisir de vous convier à un entretien pour le poste de Responsable d'exploitation, le 8 janvier à 9h30.\n\nMistral Logistique",
  ),
  about(
    "interview",
    "Solstice",
    null,
    "Solstice Talents <talents@solstice.example>",
    "2e entretien",
    "Hello Noor,\n\nSuper premier échange ! On aimerait te revoir pour un deuxième entretien avec la fondatrice. Choisis ton créneau ici.\n\nSolstice",
  ),

  // Offer
  about(
    "offer",
    "Ombrelle",
    "Responsable marketing",
    "Inès d'Ombrelle <ines@ombrelle.example>",
    "C'est un grand OUI",
    "Salut Noor,\n\nFélicitations ! On est ravis de te proposer de rejoindre Ombrelle en tant que Responsable marketing. Ton contrat arrive dans la journée.\n\nInès",
  ),
  about(
    "offer",
    "Fernway",
    "Junior Accountant",
    "Fernway Careers <careers@fernway.example>",
    "Offer of employment",
    "Dear Noor,\n\nWe are pleased to extend an offer of employment for the position of Junior Accountant. Please sign by 20 January.\n\nFernway Careers",
  ),

  // Rejection
  about(
    "rejection",
    "Cobalt Systems",
    "Site Reliability Engineer",
    "Cobalt Systems Hiring Team <no-reply@ashbyhq.example>",
    "Update from Cobalt Systems",
    "Hi Noor,\n\nThanks again for your interest in Cobalt Systems. While your skills are impressive, we've chosen to proceed with other candidates for the Site Reliability Engineer role.\n\nCobalt Systems Hiring Team",
  ),
  about(
    "rejection",
    "Banque Tournesol",
    "Conseiller clientèle",
    "Banque Tournesol <recrutement@banque-tournesol.example>",
    "Suite donnée à votre candidature",
    "Madame, Monsieur,\n\nVous avez postulé au poste de Conseiller clientèle. Nous regrettons de ne pouvoir y réserver une suite favorable.\n\nBanque Tournesol",
  ),
  about(
    "rejection",
    "Les Ateliers du Port",
    "Menuisier",
    "Les Ateliers du Port <contact@ateliers-du-port.example>",
    "Poste de Menuisier",
    "Bonjour,\n\nNous sommes désolés de vous annoncer que le poste de Menuisier a été pourvu. Nous gardons votre CV pour de futures opportunités.\n\nLes Ateliers du Port",
  ),
  about(
    "rejection",
    "Vega Conseil",
    null,
    "Hugo Martin - Vega Conseil <hugo.martin@vega-conseil.example>",
    "Retour suite à nos échanges",
    "Bonjour Noor,\n\nAprès réflexion, nous n'irons pas plus loin dans le processus avec vous. Ce choix a été difficile.\n\nHugo Martin",
  ),
  about(
    "rejection",
    "Pixel Forge",
    "Game Designer",
    "Pixel Forge <jobs@workable.example>",
    "Game Designer at Pixel Forge",
    "Hello Noor,\n\nWe appreciate the time you spent with us. We won't be moving ahead with your candidacy for the Game Designer job.\n\nPixel Forge",
  ),

  // Unrelated
  unrelated(
    "HelloWork <alertes@hellowork.example>",
    "Votre sélection du jour : Consultant data",
    "Consultant data chez Vega Conseil\nCDI, Paris\nVoir l'offre\n\nGérer mes alertes",
  ),
  unrelated(
    "Glassdoor <noreply@glassdoor.example>",
    "Fernway is hiring! Junior Accountant and more",
    "Jobs picked for you. Junior Accountant at Fernway. Easy apply.",
  ),
  unrelated(
    "Formation Pro <info@formationpro.example>",
    "Boostez vos candidatures avec notre atelier CV",
    "Inscrivez-vous à notre atelier gratuit pour décrocher plus d'entretiens.",
  ),
  unrelated(
    "Julie Chasseuse <julie@talenthunt.example>",
    "Votre profil m'intéresse",
    "Bonjour Noor,\n\nJe me permets de vous contacter car votre parcours correspond à un poste de Consultant data que je recrute. Êtes-vous à l'écoute du marché ?",
  ),
  unrelated(
    "Université <scolarite@universite.example>",
    "Candidature master : dossier reçu",
    "Bonjour,\n\nNous avons bien reçu votre candidature au master Informatique. La commission se réunira en mai.",
  ),
  unrelated(
    "Assurance <contact@assurance.example>",
    "Votre dossier est en cours d'examen",
    "Bonjour,\n\nVotre déclaration de sinistre est en cours d'examen par nos équipes.",
  ),
  unrelated(
    "Pixel Forge <news@pixelforge.example>",
    "Our new game is out",
    "Thank you for your interest in Pixel Forge! Our new game is now available.",
  ),
  unrelated(
    "Workable <no-reply@workable.example>",
    "Confirm your email address",
    "Please confirm your email address to continue applying.",
  ),
  unrelated(
    "Docteur Morel <rdv@sante.example>",
    "Confirmation de votre rendez-vous",
    "Votre rendez-vous du 8 janvier à 9h30 est confirmé.",
  ),
  unrelated(
    "Agence immo <contact@immo.example>",
    "Suite à votre candidature locative",
    "Bonjour,\n\nNous sommes au regret de vous informer que votre dossier de location n'a pas été retenu par le propriétaire.",
  ),
  unrelated(
    "Indeed <no-reply@indeed.example>",
    "Noor, n'oubliez pas de postuler",
    "Vous avez enregistré l'offre Menuisier chez Les Ateliers du Port. Postulez avant qu'elle n'expire.",
  ),
];
