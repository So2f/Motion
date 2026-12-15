import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="flex flex-col items-center gap-4 px-4 py-16 text-center">
      <h1 className="text-lg font-semibold">Cette page n&apos;existe pas</h1>
      <Button asChild variant="outline">
        <Link href="/">Retour à l&apos;accueil</Link>
      </Button>
    </section>
  );
}
