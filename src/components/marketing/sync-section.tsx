import { Check } from "lucide-react";
import { BRAND, SECTIONS, SYNC_AVAILABLE } from "./content";
import { SectionIntro } from "./section-intro";
import { SyncWorkflow } from "./sync/sync-workflow";
import { WaitlistButton } from "./waitlist-button";

// Written in the future tense until the feature exists.
const BENEFITS = SYNC_AVAILABLE
  ? [
      [
        "Détection des nouvelles candidatures",
        "Une confirmation de candidature suffit pour l’ajouter à votre tableau.",
      ],
      [
        "Mise à jour automatique des statuts",
        "Chaque réponse fait avancer la bonne candidature.",
      ],
      [
        "Identification des invitations à un entretien",
        "Vos entretiens ne se perdent plus au fond de la boîte de réception.",
      ],
    ]
  : [
      [
        "Détection des nouvelles candidatures",
        "Une confirmation de candidature suffira pour l’ajouter à votre tableau.",
      ],
      [
        "Mise à jour automatique des statuts",
        "Chaque réponse fera avancer la bonne candidature.",
      ],
      [
        "Identification des invitations à un entretien",
        "Vos entretiens ne se perdront plus au fond de la boîte de réception.",
      ],
    ];

export function SyncSection() {
  return (
    <section
      aria-labelledby="sync-titre"
      id={SECTIONS.sync}
      className="scroll-mt-17 bg-[#101a16] py-24 md:py-32"
    >
      <div className="marketing-container grid items-center gap-14 lg:grid-cols-[5fr_6fr] lg:gap-20">
        <div>
          <SectionIntro
            id="sync-titre"
            tone="dark"
            eyebrow={
              <>
                {BRAND.sync}
                {!SYNC_AVAILABLE && (
                  <span className="rounded-full border border-[#303b35] px-2.5 py-1 text-[11px] tracking-normal text-[#d4d4d8] normal-case">
                    En préparation
                  </span>
                )}
              </>
            }
            title={["Vous postulez.", "Motion s’occupe du reste."]}
            lead={
              SYNC_AVAILABLE
                ? "Une réponse arrive dans Gmail. Votre candidature évolue dans Motion."
                : "Bientôt, une réponse qui arrive dans Gmail fera évoluer votre candidature dans Motion. Sans rien saisir."
            }
          />
          <ul className="mt-10 space-y-5">
            {BENEFITS.map(([title, text]) => (
              <li key={title} className="flex gap-3.5">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#5eead4]/12">
                  <Check aria-hidden className="size-3.5 text-[#5eead4]" />
                </span>
                <div>
                  <p className="font-medium text-[#f5f5f4]">{title}</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-[#a1a1aa]">
                    {text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <WaitlistButton
            source="sync"
            className="mt-10 h-12 rounded-[10px] bg-[#f5f5f4] px-6 text-base text-[#101a16] transition-[background-color,translate] duration-200 hover:-translate-y-px hover:bg-white focus-visible:ring-[#5eead4] active:translate-y-0 motion-reduce:hover:translate-y-0"
          >
            Être informé du lancement
          </WaitlistButton>
        </div>
        <SyncWorkflow />
      </div>
    </section>
  );
}
