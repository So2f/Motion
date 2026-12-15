import type { DraggableProvided } from "@hello-pangea/dnd";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar } from "lucide-react";
import { ApplicationSourceLabel } from "@/components/identity/application-source";
import { CompanyLogo } from "@/components/identity/company-logo";
import { Badge } from "@/components/ui/badge";
import type { Application } from "@/domain/application";
import { OUTCOME_LABELS, PRIORITY_LABELS } from "@/lib/labels";
import { OUTCOME_STYLES, PRIORITY_STYLES } from "@/lib/styles";
import { cn } from "@/lib/utils";

export function ApplicationCard({
  application,
  provided,
  isDragging,
  onOpen,
}: {
  application: Application;
  provided: DraggableProvided;
  isDragging: boolean;
  onOpen: () => void;
}) {
  const { jobTitle, company, appliedOn, outcome, priority, source } = application;

  return (
    // The drag library moves the outer element, so the hover effect lives on the inner one.
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      onClick={onOpen}
      onKeyDown={(event) => {
        // Space picks the card up, Enter opens it.
        if (event.key === "Enter" && !isDragging) onOpen();
      }}
      className="group mb-3 cursor-grab outline-none active:cursor-grabbing"
    >
      <article
        className={cn(
          "relative flex items-start gap-3 rounded-xl bg-white p-4 shadow-md group-focus-visible:ring-2 group-focus-visible:ring-teal-500",
          isDragging ? "shadow-2xl ring-2 ring-teal-500" : "hover-lift",
        )}
      >
        <CompanyLogo
          name={company}
          website={application.companyWebsite}
          size={36}
        />
        <div className="min-w-0 flex-1">
          <h4 className="mb-1 text-sm font-bold break-words text-gray-900">
            {jobTitle}
          </h4>
          <p className="mb-2 text-xs font-medium break-words text-gray-500">
            {company}
          </p>
          {source && (
            <ApplicationSourceLabel
              source={source}
              customLabel={application.sourceLabel}
              variant="compact"
              className="mb-2 max-w-full text-gray-500"
            />
          )}
          <p className="mb-3 flex items-center gap-2 text-xs text-gray-500">
            <Calendar aria-hidden className="size-3" />
            {appliedOn
              ? format(parseISO(appliedOn), "d MMM", { locale: fr })
              : "Non définie"}
          </p>
          <div className="flex flex-wrap gap-2">
            <Badge className={PRIORITY_STYLES[priority]}>
              <span className="sr-only">Priorité </span>
              {PRIORITY_LABELS[priority]}
            </Badge>
            {outcome && (
              <Badge className={OUTCOME_STYLES[outcome]}>
                {OUTCOME_LABELS[outcome]}
              </Badge>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
