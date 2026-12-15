import type { CSSProperties } from "react";
import { ApplicationSourceLabel } from "@/components/identity/application-source";
import { CompanyLogo } from "@/components/identity/company-logo";
import { Badge } from "@/components/ui/badge";
import type { Stage } from "@/domain/application";
import { PRIORITY_LABELS, STAGE_LABELS } from "@/lib/labels";
import { COLUMN_STYLES, PRIORITY_STYLES } from "@/lib/styles";
import { cn } from "@/lib/utils";
import type { SimulatedApplication, Simulation } from "./simulation";

// Not the STAGES of the domain: importing it would add the validation library to the public page.
const STAGES = Object.keys(STAGE_LABELS) as Stage[];

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const formatDay = (day: number) =>
  dateFormat.format(Date.UTC(2026, 2, 10 + day));

/**
 * A presentation-only board. Cards are siblings placed over the columns by their position, so an
 * application stays the same element when it changes columns and its neighbours slide into place.
 */
export function ShowcaseBoard({ simulation }: { simulation: Simulation }) {
  const { applications, event, phase } = simulation;
  // About two seconds: from the extraction until the card has moved.
  const active = phase === "extracted" || phase === "updated";
  // Narrow screens show part of the board and follow the application.
  const focus = !event
    ? "applied"
    : phase === "updated" || phase === "rest"
      ? event.to
      : (event.from ?? event.to);

  return (
    <div className="showcase-board">
      <div
        className="showcase-track"
        style={{ "--focus": STAGES.indexOf(focus) } as CSSProperties}
      >
        {STAGES.map((stage) => {
          const count = applications.filter(
            (a) => a.stage === stage && !a.leaving,
          ).length;
          return (
            <div
              key={stage}
              className="showcase-column border-line rounded-lg border bg-white"
            >
              <div
                className={cn(
                  "flex h-11 items-center justify-between gap-1 rounded-t-[7px] px-3",
                  COLUMN_STYLES[stage].surface,
                )}
              >
                <p className="truncate text-sm font-semibold text-gray-900">
                  {STAGE_LABELS[stage]}
                </p>
                <Badge
                  data-count={stage}
                  className={cn(
                    "font-semibold tabular-nums",
                    COLUMN_STYLES[stage].badge,
                  )}
                >
                  <span key={count} className="showcase-count">
                    {count}
                  </span>
                </Badge>
              </div>
            </div>
          );
        })}
        {applications
          .map((application) => ({
            application,
            row: applications
              .filter((a) => a.stage === application.stage)
              .findIndex((a) => a.id === application.id),
          }))
          // A constant order in the document: only the position of a card changes.
          .sort((a, b) => a.application.id - b.application.id)
          .map(({ application, row }) => (
            <ShowcaseCard
              key={application.id}
              application={application}
              row={row}
              active={active && application.id === event?.applicationId}
            />
          ))}
      </div>
    </div>
  );
}

function ShowcaseCard({
  application: {
    id,
    jobTitle,
    company,
    website,
    priority,
    source,
    stage,
    sentOn,
    leaving,
  },
  row,
  active,
}: {
  application: SimulatedApplication;
  row: number;
  active: boolean;
}) {
  return (
    <div
      data-card={id}
      data-stage={stage}
      className={cn("showcase-card", active && "z-10")}
      style={
        { "--column": STAGES.indexOf(stage), "--row": row } as CSSProperties
      }
    >
      <div
        data-active={active || undefined}
        className={cn(
          "showcase-card-surface flex h-full items-start gap-2.5 rounded-lg border bg-white p-3",
          leaving && "opacity-0",
        )}
      >
        <CompanyLogo name={company} website={website} size={32} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm leading-5 font-semibold text-gray-900">
            {jobTitle}
          </p>
          <p className="truncate text-xs leading-4 text-gray-500">{company}</p>
          <ApplicationSourceLabel
            source={source}
            className="mt-2 flex text-xs leading-4 text-gray-500"
          />
          <div className="mt-2 flex items-center gap-2 text-xs whitespace-nowrap text-gray-500">
            <Badge className={PRIORITY_STYLES[priority]}>
              {PRIORITY_LABELS[priority]}
            </Badge>
            {sentOn !== null && formatDay(sentOn)}
          </div>
        </div>
      </div>
    </div>
  );
}
