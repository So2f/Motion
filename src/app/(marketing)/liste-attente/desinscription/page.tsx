import { CircleCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { unsubscribe } from "./actions";

export const metadata: Metadata = {
  title: "Désinscription de la liste d’attente",
  robots: { index: false, follow: false },
  // The link carries a personal token: it must not leak to another site.
  referrer: "no-referrer",
};

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ jeton?: string; etat?: string }>;
}) {
  const { jeton, etat } = await searchParams;

  return (
    <article className="marketing-container max-w-xl py-24 text-center md:py-32">
      {etat === "fait" ? (
        <>
          <CircleCheck aria-hidden className="text-primary mx-auto size-10" />
          <h1 className="text-ink mt-6 text-3xl font-medium tracking-[-0.03em] md:text-4xl">
            Vous êtes désinscrit.
          </h1>
          <p className="text-ink-muted mt-4 leading-relaxed">
            Si ce lien correspondait à une inscription, l’adresse a été
            supprimée de la liste d’attente de Motion Pro. Vous pouvez vous
            réinscrire à tout moment depuis la page d’accueil.
          </p>
          <Back />
        </>
      ) : etat === "indisponible" ? (
        <>
          <h1 className="text-ink text-3xl font-medium tracking-[-0.03em] md:text-4xl">
            Le service est momentanément indisponible.
          </h1>
          <p className="text-ink-muted mt-4 leading-relaxed">
            Votre demande n’a pas pu être enregistrée. Réessayez plus tard avec
            le même lien.
          </p>
          <Back />
        </>
      ) : jeton ? (
        <>
          <h1 className="text-ink text-3xl font-medium tracking-[-0.03em] md:text-4xl">
            Quitter la liste d’attente ?
          </h1>
          <p className="text-ink-muted mt-4 leading-relaxed">
            Votre adresse sera supprimée de la liste d’attente de Motion Pro.
            Vous ne serez pas prévenu de son lancement.
          </p>
          <form action={unsubscribe} className="mt-8">
            <input type="hidden" name="jeton" value={jeton} />
            <Button
              type="submit"
              className="bg-cta hover:bg-cta-hover h-12 rounded-[10px] px-6 text-base text-white"
            >
              Confirmer la désinscription
            </Button>
          </form>
          <Back label="Rester inscrit" />
        </>
      ) : (
        <>
          <h1 className="text-ink text-3xl font-medium tracking-[-0.03em] md:text-4xl">
            Lien incomplet
          </h1>
          <p className="text-ink-muted mt-4 leading-relaxed">
            Utilisez le lien de désinscription complet, tel qu’il vous a été
            donné lors de votre inscription.
          </p>
          <Back />
        </>
      )}
    </article>
  );
}

function Back({ label = "Retour à l’accueil" }: { label?: string }) {
  return (
    <Link
      href="/"
      className="text-ink decoration-line hover:decoration-ink mt-6 inline-block rounded-sm font-medium underline underline-offset-4"
    >
      {label}
    </Link>
  );
}
