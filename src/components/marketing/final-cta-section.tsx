import Link from "next/link";
import { Button } from "@/components/ui/button";

export function FinalCtaSection() {
  return (
    <section
      aria-labelledby="chapitre-titre"
      className="px-3 pb-3 md:px-6 md:pb-6"
    >
      <div className="bg-mint mx-auto max-w-[84rem] rounded-3xl px-5 py-24 text-center md:py-32">
        <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">
          Votre prochain chapitre
        </p>
        <h2
          id="chapitre-titre"
          className="text-ink mx-auto mt-4 text-[clamp(2.25rem,6vw,4rem)] leading-[1.05] font-medium tracking-[-0.04em]"
        >
          <span className="block">De belles opportunités</span>
          <span className="block">vous attendent.</span>
        </h2>
        <p className="text-ink-muted mx-auto mt-5 max-w-md text-lg leading-[1.6]">
          Faites de la place pour l’essentiel. Votre avenir.
        </p>
        <Button
          asChild
          className="bg-cta hover:bg-cta-hover mt-9 h-12 rounded-[10px] px-7 text-base text-white"
        >
          <Link href="/applications" prefetch={false}>
            Commencer gratuitement
          </Link>
        </Button>
        <p className="text-ink-muted mt-4 text-sm">
          À votre rythme. Sans carte bancaire.
        </p>
      </div>
    </section>
  );
}
