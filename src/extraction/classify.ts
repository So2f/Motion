import { normalize } from "@/domain/application";
import type { Category } from "./email";

// All patterns run on lower-case text without accents.

/** Messages that use the same words without being about an application already sent. */
const UNRELATED = [
  // Job alerts, advice and unfinished applications
  /\b(alerte|alertes) (emploi|job)|gerer mes alertes|job alert|nouvelles offres|new jobs|jobs (matching|picked)|selection du jour|is hiring\b/,
  /\bconseils pour|\batelier\b.{0,30}\b(cv|gratuit)|passez (a )?premium/,
  /finalise[rz] votre candidature|n'oubliez pas de postuler|postulez (avant|des|maintenant)|finish your application|complete your application|avez commence une candidature/,
  /security code|code de (securite|verification)|verification code|confirm your email|confirme[rz] votre adresse/,
  // Recruiters reaching out first
  /(j'ai|nous avons) (vu|consulte|decouvert) votre profil|i (came across|saw|found) your profile|a l'ecoute du marche|je me permets de vous contacter/,
  // Other kinds of applications, appointments and offers
  /\b(appartement|logement|locative|locatif|dossier de location|bailleur|chaudiere|sinistre|pret a taux|credit immobilier|votre commande|your order)\b/,
  /candidature (au|en|pour le|pour la) (master|licence|bts|but|formation)\b|parcoursup/,
];

const JOB_CONTEXT =
  /\b(candidature|candidacy|postule|recrutement|poste|cv|embauche|application|applying|applied|position|role|job|employment|hiring|careers|talents?|entretien|interview|portfolio|processus|proposition de contrat)\b/;

const REJECTION = [
  /(pas|plus) (pu )?(y )?(donner|donnerons|donne|reserver) (une |de )?(suite|reponse) ?(favorable|positive)?/,
  /ne (donnerons|donnera|pouvons|pourrons) pas (donner )?(de )?suite/,
  /ne (pouvoir|pouvons|pourrons).{0,30}suite favorable/,
  /candidature n'(a|est).{0,25}pas.{0,12}(retenue|selectionnee|aboutie?)/,
  /(pas|ne) (retenir|retenu|retenons|retiendrons) votre (candidature|profil)|votre profil n'a.{0,25}pas.{0,12}retenu/,
  /(retenu|choisi|selectionne|poursuivre avec) (un autre|une autre|d'autres) (candidat|candidate|profil)/,
  /n'irons pas plus loin|ne pas (poursuivre|aller plus loin)|ne poursuivrons pas/,
  /poste.{0,60}(a ete|est|deja) pourvu/,
  /(not|won't|will not|unable to) (to )?(be )?(mov|progress|proceed|continu)\w* (forward|ahead|further|with your)/,
  /(proceed|move forward|moving forward|continue|progress) with (other|another) (candidate|applicant)/,
  /(not|n't) (been )?(selected|successful)|position has been filled|chosen (another|other) candidate/,
];

const OFFER = [
  /promesse d'embauche|proposition d'embauche|lettre d'embauche/,
  /(plaisir|ravis?|ravies?|heureux|heureuse) de (vous|te) (proposer|offrir) (le poste|un poste|de rejoindre|un contrat|un cdi|un cdd)/,
  /(vous|te) faire une (offre|proposition)( d'embauche)?/,
  /(delighted|pleased|happy|thrilled|excited) to (offer you|extend)|offer of employment|your offer letter|job offer (is|letter|attached)/,
];

const INTERVIEW = [
  /(invit\w+|convi\w+|convo[cq]\w+|convenir|confirm\w*|propos\w*|planifi\w+|fix(er|ons)|revoir)\b.{0,50}\b(entretien|rendez-vous|rdv)\b/,
  /(souhait\w+|aimer\w+|serions ravis de|voudrions) (vous|te) (rencontrer|revoir)/,
  /(invite|schedule|book|arrange|confirm)\b.{0,50}\b(interview|call|meet)\b/,
  /\binterview\b.{0,30}\b(confirmed|scheduled|invitation)|your interview (is|for|on|with)/,
  /invite you to meet/,
];

const IN_PROGRESS = [
  /test technique|etude de cas|cas pratique|coding (challenge|test)|take-home|technical (test|assessment)|online assessment/,
  /en cours d'(examen|etude|analyse|evaluation)|under review|being reviewed/,
  /preselectionne|shortlisted|retenu notre attention/,
  /(etape suivante|prochaine etape|next (step|stage|round))/,
  /(like|want|decided|pleased) to (move|proceed) (forward|ahead)/,
];

const RECEIVED = [
  /(bien|bonne) (recu|reception|enregistree?|arrivee?|parvenue?|transmise?|envoyee?|prise? en compte)/,
  /(accus\w+|confirm\w+).{0,20}reception/,
  /candidature.{0,120}(a ete|est) (bien )?(recue|envoyee|enregistree|transmise|prise en compte|arrivee)|candidature (recue|envoyee)/,
  /(avoir|d'avoir) (postule|depose|envoye|soumis)/,
  /merci (pour|de) (votre|ta) candidature|remerci\w+ (pour|de) votre candidature/,
  /(thank you|thanks) for (applying|your application|submitting)/,
  /(have|we've|we) received your (application|resume|cv)/,
  /application.{0,100}(was|has been|is) (successfully )?(sent|received|submitted)|application received/,
];

/** "No news within three weeks means no": an announcement, not an answer. */
const SILENCE_MEANS_NO =
  /(sans|pas de|aucun\w*) (reponse|retour|nouvelles?)|(do not|don't|not) hear|considere[rz] que/;
/** "If your profile fits, we will invite you": what follows the condition has not happened. */
const CONDITION =
  /\b(si|if|should|lorsque|only|seuls?|seules?|en cas|le cas echeant|soit)\b/;

const matches = (patterns: RegExp[], text: string) =>
  patterns.some((pattern) => pattern.test(text));

/** Cheap first look at a header. Only false when the email is clearly something else. */
export function mayBeRelevant(subject: string, snippet: string): boolean {
  return !matches(UNRELATED, normalize(`${subject}\n${snippet}`));
}

/** null when the email says nothing about an application already sent. */
export function classify(subject: string, text: string): Category | null {
  const all = normalize(`${subject}\n${text}`);
  if (matches(UNRELATED, all) || !JOB_CONTEXT.test(all)) return null;

  const sentences = all
    .split(/(?<=[.!?])\s+|\n+/)
    .filter((sentence) => !SILENCE_MEANS_NO.test(sentence));
  const facts = sentences.filter((sentence) => !CONDITION.test(sentence));
  const some = (patterns: RegExp[], from: string[]) =>
    from.some((sentence) => matches(patterns, sentence));

  // Most decisive first: a rejection often thanks for the application and the interview.
  // "If your background is strong, we chose someone else" is still a rejection.
  if (some(REJECTION, sentences)) return "rejection";
  if (some(OFFER, facts)) return "offer";
  if (some(INTERVIEW, facts)) return "interview";
  if (some(IN_PROGRESS, facts)) return "in_progress";
  if (some(RECEIVED, facts)) return "received";
  return null;
}
