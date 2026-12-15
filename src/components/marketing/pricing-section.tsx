import { Check } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PLANS, SECTIONS, formatPrice } from "./content";
import { SectionIntro } from "./section-intro";
import { WaitlistButton } from "./waitlist-button";

// Free lists what the application does today. Pro lists what is being prepared.
const FREE_FEATURES = [
  "Suivi manuel des candidatures",
  "Vues Kanban et liste",
  "Notes et priorités",
  "Statistiques de recherche",
  "Aucune connexion Gmail nécessaire",
];
const PRO_FEATURES = [
  "Tout le plan Free",
  "Synchronisation automatique avec Gmail",
  "Détection des nouvelles candidatures",
  "Mise à jour automatique des statuts",
  "Suivi des réponses et entretiens",
];

export function PricingSection() {
  const { free, pro } = PLANS;
  return (
    <section
      aria-labelledby="tarifs-titre"
      id={SECTIONS.pricing}
      className="scroll-mt-20 py-24 md:py-32"
    >
      <div className="marketing-container">
        <SectionIntro
          id="tarifs-titre"
          align="center"
          eyebrow="Des tarifs simples"
          title={["Commencez gratuitement.", "Automatisez à votre rythme."]}
          lead="Deux façons d’utiliser Motion. Un même objectif."
        />
        <div className="mx-auto mt-14 grid max-w-4xl gap-5 md:mt-16 md:grid-cols-2">
          <Plan
            name={free.name}
            price={free.monthlyPrice}
            tagline="Organisez votre recherche."
            features={FREE_FEATURES}
            className="border-line bg-white"
          >
            <Button
              asChild
              variant="outline"
              className="border-line hover:bg-mint h-12 w-full rounded-[10px] bg-transparent text-base shadow-none"
            >
              <Link href="/applications" prefetch={false}>
                Commencer gratuitement
              </Link>
            </Button>
          </Plan>
          <Plan
            name={pro.name}
            price={pro.monthlyPrice}
            tagline="Automatisez votre recherche."
            features={PRO_FEATURES}
            upcoming={!pro.available}
            className="bg-mint border-[#bcd8c8]"
          >
            {/* No checkout: Pro is not sold yet, only announced. */}
            <WaitlistButton
              source="pricing"
              className="bg-cta hover:bg-cta-hover h-12 w-full rounded-[10px] text-base text-white transition-[background-color,translate,box-shadow] duration-200 hover:-translate-y-px hover:shadow-[0_8px_20px_-10px_rgb(20_46_41/0.5)] active:translate-y-0 motion-reduce:hover:translate-y-0"
            >
              Rejoindre la liste d’attente
            </WaitlistButton>
          </Plan>
        </div>
        <p className="text-ink-muted mx-auto mt-8 max-w-xl text-center text-sm leading-relaxed">
          Tarif Pro indicatif. Aucun paiement aujourd’hui.
        </p>
      </div>
    </section>
  );
}

function Plan({
  name,
  price,
  tagline,
  features,
  upcoming = false,
  className,
  children,
}: {
  name: string;
  price: number;
  tagline: string;
  features: string[];
  upcoming?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <article
      className={cn("flex flex-col rounded-3xl border p-7 sm:p-9", className)}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-ink text-lg font-semibold tracking-tight">
          {name}
        </h3>
        {upcoming && (
          <span className="text-cta rounded-full bg-white px-2.5 py-1 text-xs font-medium">
            En préparation
          </span>
        )}
      </div>
      <p className="mt-6 flex items-baseline gap-1.5">
        <span className="text-ink text-5xl font-medium tracking-[-0.04em]">
          {formatPrice(price)}
        </span>
        <span className="text-ink-muted">/ mois</span>
      </p>
      <p className="text-ink-muted mt-3 leading-relaxed">{tagline}</p>
      <ul className="border-line/80 mt-7 mb-9 space-y-3 border-t pt-7">
        {features.map((feature) => (
          <li key={feature} className="text-ink flex gap-3">
            <Check
              aria-hidden
              className="text-primary mt-0.5 size-5 shrink-0"
            />
            {feature}
          </li>
        ))}
      </ul>
      <div className="mt-auto">{children}</div>
    </article>
  );
}
