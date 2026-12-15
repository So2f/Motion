import type { Metadata } from "next";
import Link from "next/link";
import { GmailImportView } from "./gmail-import-view";

export const metadata: Metadata = { title: "Import Gmail" };

export default function GmailPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-gray-900">
        Import Gmail
      </h1>
      <p className="text-muted-foreground mb-6 text-sm">
        Motion cherche tes emails de recrutement et en fait des candidatures.
        Rien n&apos;est ajouté sans ton accord.
      </p>
      <GmailImportView />
      <p className="text-muted-foreground mt-6 text-sm">
        Tu n&apos;utilises pas Gmail ?{" "}
        <Link
          href="/read-email"
          className="text-primary underline underline-offset-4"
        >
          Colle un email
        </Link>
        .
      </p>
    </div>
  );
}
