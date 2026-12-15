"use client";

import { ApplicationBoard } from "@/components/applications/application-board";
import { ApplicationStats } from "@/components/applications/application-stats";
import { ApplicationsGate } from "@/components/applications/applications-gate";
import { useApplications } from "@/components/applications/applications-provider";

export function DashboardView() {
  const { applications } = useApplications();
  return (
    <ApplicationsGate>
      {(visible) => (
        <div className="space-y-8">
          {/* Figures cover the whole search, whatever the current filter. */}
          <ApplicationStats applications={applications} />
          <section>
            <h2 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">
              Suivi des candidatures
            </h2>
            <ApplicationBoard applications={visible} />
          </section>
        </div>
      )}
    </ApplicationsGate>
  );
}
