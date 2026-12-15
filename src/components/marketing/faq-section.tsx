import { Minus, Plus } from "lucide-react";
import { BRAND, SECTIONS } from "./content";

// Answers describe the product as it is. No date, legal guarantee or cancellation term is promised.
const QUESTIONS = [
  {
    question: "Motion est-il vraiment gratuit ?",
    answer: `Oui. Le suivi manuel de vos candidatures est gratuit et ne demande aucune carte bancaire. Seul le suivi automatique, encore en préparation, fera partie de ${BRAND.pro}.`,
  },
  {
    question: "Dois-je connecter mon compte Gmail ?",
    answer:
      "Non. Vous pouvez tout gérer à la main, sans jamais connecter Gmail. La connexion ne sert qu’à retrouver vos candidatures à partir de vos emails.",
  },
  {
    question: "Motion peut-il lire mes emails personnels ?",
    answer:
      "Si vous connectez Gmail, l’autorisation demandée à Google permet de lire votre boîte de réception, en lecture seule. Motion n’y recherche que les messages liés au recrutement, les analyse dans votre navigateur sans les enregistrer, et n’ajoute que les candidatures que vous validez. Il ne peut ni envoyer, ni modifier, ni supprimer un email.",
  },
  {
    question:
      "Puis-je utiliser Motion avec LinkedIn, Indeed ou Welcome to the Jungle ?",
    answer:
      "Oui. Vous postulez où vous voulez, puis vous retrouvez toutes vos candidatures dans Motion. Motion n’est affilié à aucune de ces plateformes.",
  },
  {
    question: "Comment fonctionne le suivi automatique ?",
    answer:
      "Le principe : quand un recruteur vous écrit, Motion reconnaît l’entreprise, le poste et l’étape, puis met à jour la candidature concernée. Vous pourrez toujours corriger ce qu’il a compris, et vos corrections seront conservées.",
  },
  {
    question: `Quand ${BRAND.pro} sera-t-il disponible ?`,
    answer:
      "Nous n’avons pas encore de date à annoncer. Vous pouvez rejoindre la liste d’attente pour être parmi les premiers informés. Le suivi manuel, lui, est disponible dès aujourd’hui.",
  },
  {
    question: "Que deviennent mes données si je quitte Motion ?",
    answer:
      "Vos candidatures sont enregistrées uniquement dans votre navigateur : Motion n’en conserve aucune copie. Pour les supprimer, effacez les données de ce site dans votre navigateur. Si vous avez rejoint la liste d’attente, le lien de désinscription remis lors de l’inscription supprime votre adresse.",
  },
  {
    question: "Puis-je arrêter mon abonnement lorsque j’ai trouvé un emploi ?",
    answer: `${BRAND.pro} n’est pas encore proposé : aucun abonnement n’existe aujourd’hui. Les conditions de résiliation seront précisées avant son lancement.`,
  },
];

export function FaqSection() {
  return (
    <section
      aria-labelledby="questions-titre"
      id={SECTIONS.faq}
      className="scroll-mt-20 py-24 md:py-32"
    >
      <div className="marketing-container max-w-[50rem]">
        <h2
          id="questions-titre"
          className="text-ink text-center text-4xl font-medium tracking-[-0.03em] md:text-5xl"
        >
          Encore des questions ?
        </h2>
        {/* Native disclosure widgets: keyboard, expanded state and find-in-page come for free. */}
        <div className="border-line mt-12 border-t md:mt-14">
          {QUESTIONS.map(({ question, answer }) => (
            <details
              key={question}
              className="faq-item border-line group border-b"
            >
              <summary className="text-ink hover:text-primary flex cursor-pointer list-none items-center justify-between gap-6 rounded-sm py-6 text-lg font-medium tracking-tight transition-colors duration-200 [&::-webkit-details-marker]:hidden">
                {question}
                <span className="text-ink-muted relative size-5 shrink-0">
                  <Plus
                    aria-hidden
                    className="absolute inset-0 size-5 transition-[opacity,rotate] duration-200 group-open:rotate-90 group-open:opacity-0 motion-reduce:transition-none"
                  />
                  <Minus
                    aria-hidden
                    className="absolute inset-0 size-5 -rotate-90 opacity-0 transition-[opacity,rotate] duration-200 group-open:rotate-0 group-open:opacity-100 motion-reduce:transition-none"
                  />
                </span>
              </summary>
              <p className="text-ink-muted max-w-2xl pr-10 pb-7 leading-relaxed">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
