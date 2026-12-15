import type { Metadata } from "next";
import { ApplicationsView } from "./applications-view";

export const metadata: Metadata = { title: "Candidatures" };

export default function ApplicationsPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold tracking-tight text-gray-900">
        Candidatures
      </h1>
      <ApplicationsView />
    </>
  );
}
