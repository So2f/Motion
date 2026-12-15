import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SYNC_AVAILABLE } from "./content";
import { ProductShowcase } from "./showcase/product-showcase";

const DESCRIPTION = SYNC_AVAILABLE
  ? "Toutes vos candidatures, vos réponses et vos entretiens au même endroit. Connectez Gmail et laissez Motion les organiser automatiquement."
  : "Toutes vos candidatures, vos réponses et vos entretiens au même endroit. Organisez votre recherche dès aujourd’hui et découvrez bientôt le suivi automatique avec Gmail.";

export function HeroSection() {
  return (
    <section className="pb-16 md:pb-24">
      <div className="mx-auto max-w-4xl px-5 pt-10 pb-10 text-center md:pt-10 md:pb-10">
        <p className="text-primary text-sm font-medium">
          Votre recherche d’emploi, simplifiée.
        </p>
        <h1 className="mt-4 text-[clamp(2rem,9vw,3.75rem)] leading-[1.06] font-medium tracking-[-0.04em] lg:text-[4.5rem]">
          <span className="block">Votre prochain emploi.</span>{" "}
          <span className="block">L’esprit plus libre.</span>
        </h1>
        <p className="text-ink-muted mx-auto mt-5 max-w-[42rem] text-lg leading-[1.6] text-balance">
          {DESCRIPTION}
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            asChild
            className="bg-cta hover:bg-cta-hover h-12 rounded-[10px] px-6 text-base text-white"
          >
            <Link href="/applications" prefetch={false}>
              Commencer gratuitement
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="border-line hover:bg-mint h-12 rounded-[10px] bg-transparent px-6 text-base shadow-none"
          >
            <Link href="/demo" prefetch={false}>
              Explorer la démo
            </Link>
          </Button>
        </div>
        <p className="text-ink-muted mt-4 text-sm">
          Sans carte bancaire. Gmail facultatif.
        </p>
      </div>
      <ProductShowcase />
    </section>
  );
}
