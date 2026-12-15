"use client";

import { Columns3, List, Pause, Play, Search } from "lucide-react";
import { useRef } from "react";
import { LogoMark } from "@/components/layout/logo";
import { NAVIGATION } from "@/components/layout/navigation";
import { cn } from "@/lib/utils";
import { ShowcaseBoard } from "./showcase-board";
import { ShowcaseNotice } from "./showcase-notice";
import { useSimulation } from "./use-simulation";

/** The applications page at work: a simulated job search moves forward while the visitor watches. */
export function ProductShowcase() {
  const stageRef = useRef<HTMLDivElement>(null);
  const { simulation, playing, paused, togglePaused } = useSimulation(stageRef);
  const ControlIcon = paused ? Play : Pause;

  return (
    <figure id="produit" className="scroll-mt-20 px-3 md:px-6">
      <div
        ref={stageRef}
        data-phase={simulation.phase}
        data-playing={playing}
        className="showcase-stage mx-auto max-w-[84rem] overflow-hidden rounded-2xl"
      >
        <div
          role="img"
          aria-label="Simulation du tableau des candidatures de Motion, avec des candidatures fictives. À chaque email de recruteur, la candidature concernée avance d’une étape : candidature envoyée, en cours, entretien, offre."
        >
          <div
            aria-hidden
            className="pointer-events-none relative mx-auto max-w-[77rem] px-4 pt-6 select-none md:px-8 md:pt-8 lg:px-12"
          >
            <div className="showcase-window rounded-t-2xl border border-b-0 border-white bg-white/50 p-1 pb-0 md:p-1.5 md:pb-0">
              <div className="border-line flex overflow-hidden rounded-t-[10px] border border-b-0 bg-[#fafaf8] font-(family-name:--font-inter) md:[zoom:0.84]">
                <ShowcaseSidebar />
                <div className="min-w-0 flex-1">
                  <div className="border-line flex h-14 items-center gap-6 border-b bg-white px-4 md:px-5">
                    <p className="text-lg font-bold tracking-tight text-gray-900">
                      Candidatures
                    </p>
                    <div className="border-line hidden h-8 w-72 items-center gap-2.5 rounded-md border px-3 text-sm text-gray-500 lg:flex">
                      <Search className="size-4" />
                      Rechercher...
                    </div>
                    <div className="ml-auto hidden gap-2 text-sm font-medium md:flex">
                      <p className="bg-primary flex h-8 items-center gap-2 rounded-md px-3 text-white">
                        <Columns3 className="size-4" /> Cartes
                      </p>
                      <p className="border-line flex h-8 items-center gap-2 rounded-md border bg-white px-3 text-gray-900">
                        <List className="size-4" /> Liste
                      </p>
                    </div>
                  </div>
                  <div className="p-3 pr-0 pb-6 md:p-5 md:pb-8">
                    <ShowcaseBoard simulation={simulation} />
                  </div>
                </div>
              </div>
            </div>
            <ShowcaseNotice simulation={simulation} />
          </div>
        </div>
      </div>
      <figcaption className="text-ink-muted mx-auto mt-4 flex max-w-xl flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-[13px]">
        <span>
          Simulation avec des données fictives. Le suivi automatique arrive
          bientôt.
        </span>
        <button
          type="button"
          onClick={togglePaused}
          className="hover:text-ink inline-flex h-8 items-center gap-1.5 rounded-md px-2 font-medium transition-colors"
        >
          <ControlIcon aria-hidden className="size-3.5" />
          {paused ? "Lancer la simulation" : "Mettre en pause"}
        </button>
      </figcaption>
    </figure>
  );
}

function ShowcaseSidebar() {
  return (
    <div className="border-line hidden w-52 shrink-0 border-r xl:block">
      <div className="flex h-14 items-center gap-2.5 px-4">
        <LogoMark className="size-8 rounded-lg shadow-none" />
        <p className="text-lg font-bold tracking-tight text-gray-900">Motion</p>
      </div>
      <ul className="space-y-1 px-3 pt-3">
        {NAVIGATION.map(({ title, icon: Icon }, index) => (
          <li
            key={title}
            className={cn(
              "flex h-9 items-center gap-2.5 rounded-lg border border-transparent px-3 text-sm font-medium text-gray-600",
              index === 1 &&
                "border-teal-200 bg-linear-to-r from-teal-50 to-teal-100 text-teal-700",
            )}
          >
            <Icon className="size-4" />
            {title}
          </li>
        ))}
      </ul>
    </div>
  );
}
