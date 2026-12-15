import { ArrowRight, Bookmark, Check, LoaderCircle, Mail } from "lucide-react";
import { CompanyLogo } from "@/components/identity/company-logo";
import { Badge } from "@/components/ui/badge";
import { STAGE_LABELS } from "@/lib/labels";
import { COLUMN_STYLES } from "@/lib/styles";
import { cn } from "@/lib/utils";
import type { EventKind, Phase, Simulation } from "./simulation";

const COPY: Record<EventKind, { title: string; done: string }> = {
  saved: { title: "Offre repérée", done: "Offre enregistrée" },
  detected: { title: "Nouvel email reçu", done: "Candidature détectée" },
  sent: { title: "Candidature confirmée", done: "Candidature envoyée" },
  reply: { title: "Réponse d’un recruteur", done: "Réponse détectée" },
  interview: { title: "Invitation à un entretien", done: "Entretien détecté" },
  offer: { title: "Nouvelle offre reçue", done: "Offre détectée" },
};

/** The single notification. It tells the event being played, then leaves until the next one. */
export function ShowcaseNotice({
  simulation: { event, phase },
}: {
  simulation: Simulation;
}) {
  if (!event) return null;
  // Saving an offer is the one thing the visitor would do by hand.
  const manual = event.kind === "saved";
  const { title, done } = COPY[event.kind];
  const updated = phase === "updated" || phase === "rest";
  const Icon = manual ? Bookmark : Mail;
  return (
    <div
      data-notice={phase === "rest" ? undefined : event.kind}
      data-hidden={phase === "rest" || undefined}
      className="showcase-notice border-line grid grid-cols-[auto_1fr] items-center gap-x-2.5 rounded-xl border bg-white p-3 text-left"
    >
      {/* The employer, and what brought the news: an email, or the visitor's own hand. */}
      <div className="relative row-span-2 md:row-span-1">
        <CompanyLogo name={event.company} website={event.website} size={36} />
        <span className="border-line absolute -right-1.5 -bottom-1.5 flex size-5 items-center justify-center rounded-full border bg-white">
          <Icon className="text-primary size-3" />
        </span>
      </div>
      <div className="min-w-0">
        <p
          key={updated ? done : title}
          className="showcase-swap text-ink truncate text-sm leading-5 font-medium"
        >
          {updated ? done : title}
        </p>
        <p className="text-ink-muted hidden truncate text-[13px] leading-5 md:block">
          {event.company}
        </p>
      </div>
      {/* Under the title on a phone, where the notification must not hide the board. */}
      <div className="border-line md:col-span-2 md:mt-3 md:border-t md:pt-2.5">
        <div
          key={phase === "rest" ? "updated" : phase}
          className="showcase-swap h-5 md:h-6"
        >
          <Detail phase={phase} event={event} manual={manual} />
        </div>
      </div>
    </div>
  );
}

function Detail({
  phase,
  event,
  manual,
}: {
  phase: Phase;
  event: NonNullable<Simulation["event"]>;
  manual: boolean;
}) {
  const line =
    "text-ink-muted flex h-full items-center gap-2 text-[13px] whitespace-nowrap";
  if (phase === "received")
    return (
      <p className={line}>
        <span className="md:hidden">{event.company} · à l’instant</span>
        <span className="hidden md:inline">À l’instant</span>
      </p>
    );
  if (phase === "analysing") {
    return (
      <p className={line}>
        <LoaderCircle className="showcase-spinner text-primary size-3.5" />
        {manual ? "Ajout à votre liste" : "Motion analyse la réponse"}
      </p>
    );
  }
  if (phase === "extracted" || !manual) {
    return (
      <div className="flex h-full items-center gap-1.5 font-(family-name:--font-inter)">
        {phase !== "extracted" && (
          <Check
            aria-label="Mis à jour"
            className="text-primary size-3.5 shrink-0"
          />
        )}
        {event.from ? (
          <Badge
            className={cn(
              "px-1.5 py-0 text-[11px] md:py-0.5",
              COLUMN_STYLES[event.from].badge,
            )}
          >
            {STAGE_LABELS[event.from]}
          </Badge>
        ) : (
          <span className="text-ink-muted text-xs">Nouveau</span>
        )}
        <ArrowRight className="text-ink-muted size-3.5 shrink-0" />
        <Badge
          className={cn(
            "px-1.5 py-0 text-[11px] md:py-0.5",
            COLUMN_STYLES[event.to].badge,
          )}
        >
          {STAGE_LABELS[event.to]}
        </Badge>
      </div>
    );
  }
  return (
    <p className={line}>
      <Check className="text-primary size-3.5 shrink-0" />
      Ajoutée à la main
    </p>
  );
}
