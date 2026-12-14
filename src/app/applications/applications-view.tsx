"use client";

import { useState } from "react";
import { Columns3, List } from "lucide-react";
import { ApplicationBoard } from "@/components/applications/application-board";
import { ApplicationTable } from "@/components/applications/application-table";
import { ApplicationsGate } from "@/components/applications/applications-gate";
import { Button } from "@/components/ui/button";

const VIEWS = [
  { id: "board", label: "Cartes", icon: Columns3 },
  { id: "list", label: "Liste", icon: List },
] as const;

export function ApplicationsView() {
  const [view, setView] = useState<(typeof VIEWS)[number]["id"]>("board");
  return (
    <ApplicationsGate>
      {(visible) => (
        <div className="space-y-6">
          <div role="group" aria-label="Affichage" className="flex gap-2">
            {VIEWS.map(({ id, label, icon: Icon }) => (
              <Button
                key={id}
                size="sm"
                variant={view === id ? "default" : "outline"}
                aria-pressed={view === id}
                onClick={() => setView(id)}
              >
                <Icon aria-hidden />
                {label}
              </Button>
            ))}
          </div>
          {view === "board" ? (
            <ApplicationBoard applications={visible} />
          ) : (
            <ApplicationTable applications={visible} />
          )}
        </div>
      )}
    </ApplicationsGate>
  );
}
