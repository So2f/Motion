import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { ApplicationSourceLabel } from "@/components/identity/application-source";
import { CompanyLogo } from "@/components/identity/company-logo";
import { STAGE_LABELS } from "@/lib/labels";
import { COLUMN_STYLES } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { SECTIONS } from "./content";
import { SectionIntro } from "./section-intro";

const STEPS: { title: string; text: string; illustration: ReactNode }[] = [
  {
    title: "Postulez.",
    text: "Sur LinkedIn, Welcome to the Jungle ou directement auprès des entreprises.",
    illustration: <ApplyIllustration />,
  },
  {
    title: "Organisez.",
    text: "Centralisez vos candidatures et retrouvez chaque information au bon endroit.",
    illustration: <OrganizeIllustration />,
  },
  {
    title: "Avancez.",
    text: "Suivez votre progression, préparez vos entretiens et gardez le cap.",
    illustration: <ProgressIllustration />,
  },
];

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="comment-ca-marche-titre"
      id={SECTIONS.howItWorks}
      className="scroll-mt-20 py-24 md:py-32"
    >
      <div className="marketing-container">
        <SectionIntro
          id="comment-ca-marche-titre"
          eyebrow="Une recherche plus simple"
          title={["Moins de gestion.", "Plus de temps pour avancer."]}
          lead="Votre énergie mérite d’être consacrée à votre prochain emploi. Pas à la gestion d’un tableur."
        />
        <ol className="border-line mt-14 grid border-t md:mt-20 lg:grid-cols-3">
          {STEPS.map(({ title, text, illustration }, index) => (
            <li
              key={title}
              className={cn(
                "border-line flex flex-col gap-6 py-10 lg:px-8 lg:pt-10 lg:pb-0",
                index > 0 && "border-t lg:border-t-0 lg:border-l",
                index === 0 && "lg:pl-0",
                index === STEPS.length - 1 && "lg:pr-0",
              )}
            >
              <div className="grid grid-cols-[2.5rem_1fr] gap-x-3 sm:max-w-md lg:max-w-none">
                <span className="text-primary pt-1 text-sm font-medium tabular-nums">
                  0{index + 1}
                </span>
                <div>
                  <h3 className="text-ink text-xl font-medium tracking-tight">
                    {title}
                  </h3>
                  <p className="text-ink-muted mt-2 leading-relaxed">{text}</p>
                </div>
              </div>
              <div
                aria-hidden
                className="border-line flex h-56 items-center justify-center rounded-2xl border bg-white/60 p-5 font-(family-name:--font-inter) sm:p-6 lg:mt-auto"
              >
                {illustration}
              </div>
            </li>
          ))}
        </ol>
        <p className="text-ink-muted mt-8 text-[13px]">
          Illustrations avec des données fictives.
        </p>
      </div>
    </section>
  );
}

const card =
  "border-line w-full rounded-xl border bg-white shadow-[0_1px_2px_rgb(20_46_41/0.05)]";

/** A job posting and the confirmation that the application left. */
function ApplyIllustration() {
  return (
    <div className="w-full max-w-[17rem] space-y-2.5">
      <div className={cn(card, "p-3.5")}>
        <div className="flex items-center gap-2.5">
          <CompanyLogo name="Studio Mirabelle" size={34} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">
              UX designer
            </p>
            <p className="truncate text-xs text-gray-500">
              Studio Mirabelle · Lyon
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-2.5">
          <ApplicationSourceLabel
            source="welcome_to_the_jungle"
            className="text-xs text-gray-500"
          />
          <span className="bg-cta shrink-0 rounded-md px-2 py-1 text-[11px] font-medium text-white">
            Postuler
          </span>
        </div>
      </div>
      <div
        className={cn(
          card,
          "flex items-center gap-2 px-3.5 py-2.5 text-xs text-gray-600",
        )}
      >
        <span className="bg-mint flex size-5 items-center justify-center rounded-full">
          <Check className="text-primary size-3" />
        </span>
        Candidature envoyée
      </div>
    </div>
  );
}

const MINI_BOARD = [
  { stage: "in_progress", cards: ["Studio Mirabelle", "Groupe Merisier"] },
  { stage: "interview", cards: ["Maison Pivoine"] },
  { stage: "offer", cards: ["Brumaire Labs"] },
] as const;

/** Three columns of the board, with the same colors as the application. */
function OrganizeIllustration() {
  return (
    <div className="grid w-full max-w-[20rem] grid-cols-3 gap-1.5 xl:gap-2">
      {MINI_BOARD.map(({ stage, cards }) => (
        <div
          key={stage}
          className="border-line min-w-0 rounded-lg border bg-white"
        >
          <p
            className={cn(
              "rounded-t-[7px] px-1.5 py-1.5 text-[10px] leading-tight font-semibold text-gray-800 xl:px-2 xl:text-[11px]",
              COLUMN_STYLES[stage].surface,
            )}
          >
            {STAGE_LABELS[stage]}
          </p>
          <div className="space-y-1.5 p-1.5">
            {cards.map((company) => (
              <div
                key={company}
                className="flex items-center gap-1.5 rounded-md border border-gray-100 p-1.5"
              >
                <CompanyLogo name={company} size={22} />
                <span className="h-1.5 flex-1 rounded-full bg-gray-200" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const PROGRESS = [
  { label: "Candidatures", value: 12, width: "100%" },
  { label: "Réponses", value: 5, width: "42%" },
  { label: "Entretiens", value: 3, width: "25%" },
];

/** The kind of overview the dashboard gives. */
function ProgressIllustration() {
  return (
    <div className={cn(card, "w-full max-w-[17rem] p-4")}>
      <div className="flex items-baseline justify-between">
        <p className="text-xs font-medium text-gray-500">Cette semaine</p>
        <p className="text-primary text-xs font-medium">Entretien jeudi</p>
      </div>
      <ul className="mt-3 space-y-2.5">
        {PROGRESS.map(({ label, value, width }) => (
          <li key={label}>
            <div className="flex justify-between text-xs">
              <span className="text-gray-600">{label}</span>
              <span className="font-semibold text-gray-900 tabular-nums">
                {value}
              </span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-teal-500"
                style={{ width }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
