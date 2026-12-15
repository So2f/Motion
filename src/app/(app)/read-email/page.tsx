import type { Metadata } from "next";
import { ReadEmailView } from "./read-email-view";

export const metadata: Metadata = { title: "Lire un email" };

export default function ReadEmailPage() {
  return (
    <>
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-gray-900">
        Lire un email
      </h1>
      <p className="text-muted-foreground mb-6 max-w-2xl text-sm">
        Colle un email de recrutement : Motion en tire l&apos;entreprise, le
        poste et l&apos;étape. La lecture se fait dans ton navigateur. Le texte
        de l&apos;email n&apos;est ni envoyé ni enregistré.
      </p>
      <ReadEmailView />
    </>
  );
}
