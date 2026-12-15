"use client";

import { useDeferredValue, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { matchesSearch, type Application } from "@/domain/application";
import { useApplications } from "./applications-provider";

/** Handles loading, unreadable, empty and no-match states for every application view. */
export function ApplicationsGate({
  children,
}: {
  children: (visible: Application[]) => ReactNode;
}) {
  const { applications, status, query, setQuery, setDemo, setEditor } =
    useApplications();
  const deferredQuery = useDeferredValue(query);

  if (status === "loading") {
    return (
      <div
        className="space-y-4"
        role="status"
        aria-label="Chargement des candidatures"
      >
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (status === "unreadable") {
    return (
      <Message title="Tes candidatures sont illisibles">
        <p>
          Les données enregistrées dans ce navigateur sont endommagées. Rien
          n&apos;a été effacé ni remplacé.
        </p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Réessayer
        </Button>
      </Message>
    );
  }

  if (applications.length === 0) {
    return (
      <Message title="Commence par une candidature">
        <p>
          Ajoute la dernière offre à laquelle tu as postulé. Le poste et
          l&apos;entreprise suffisent, le reste peut attendre.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={() => setEditor({ mode: "create" })}>
            Ajouter une candidature
          </Button>
          <Button variant="outline" onClick={() => setDemo(true)}>
            Explorer la démo
          </Button>
        </div>
      </Message>
    );
  }

  const visible = applications.filter((item) =>
    matchesSearch(item, deferredQuery),
  );
  if (visible.length === 0) {
    return (
      <Message title={`Aucun résultat pour « ${deferredQuery.trim()} »`}>
        <Button variant="outline" onClick={() => setQuery("")}>
          Effacer la recherche
        </Button>
      </Message>
    );
  }
  return children(visible);
}

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="text-muted-foreground mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center text-sm">
      <h2 className="text-foreground text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}
