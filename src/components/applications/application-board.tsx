"use client";

import { useState } from "react";
import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult,
} from "@hello-pangea/dnd";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OUTCOMES, type Application, type Outcome } from "@/domain/application";
import {
  COLUMNS,
  columnOf,
  groupByColumn,
  positionAt,
  type Column,
} from "@/domain/board";
import { COLUMN_LABELS, OUTCOME_LABELS } from "@/lib/labels";
import { COLUMN_STYLES } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { ApplicationCard } from "./application-card";
import { useApplications } from "./applications-provider";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const DRAG_INSTRUCTIONS =
  "Appuie sur Entrée pour ouvrir la candidature, ou sur Espace pour la déplacer. Utilise ensuite les flèches, puis Espace pour la déposer ou Échap pour annuler.";

const isColumn = (value: string): value is Column =>
  COLUMNS.some((column) => column === value);

export function ApplicationBoard({
  applications,
}: {
  applications: Application[];
}) {
  const { update, setEditor } = useApplications();
  /** A card dropped on "closed", waiting for the user to say how it ended. */
  const [pending, setPending] = useState<{
    application: Application;
    position: number;
  } | null>(null);
  const groups = groupByColumn(applications);

  const handleDragEnd = ({ draggableId, source, destination }: DropResult) => {
    if (!destination || !isColumn(destination.droppableId)) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    )
      return;
    const application = applications.find(({ id }) => id === draggableId);
    if (!application) return;

    const target = destination.droppableId;
    const others = groups[target].filter(({ id }) => id !== draggableId);
    const position = positionAt(others, destination.index);

    if (target === columnOf(application))
      void update(draggableId, { position });
    else if (target === "closed") setPending({ application, position });
    else void update(draggableId, { stage: target, outcome: null, position });
  };

  const close = (outcome: Outcome) => {
    if (pending)
      void update(pending.application.id, {
        outcome,
        position: pending.position,
      });
    setPending(null);
  };

  return (
    <>
      <DragDropContext
        onDragEnd={handleDragEnd}
        dragHandleUsageInstructions={DRAG_INSTRUCTIONS}
        onDragUpdate={({ destination }, { announce }) =>
          announce(
            destination && isColumn(destination.droppableId)
              ? `${COLUMN_LABELS[destination.droppableId]}, position ${destination.index + 1}`
              : "En dehors des colonnes",
          )
        }
      >
        <div className="flex gap-4 overflow-x-auto pb-6">
          {COLUMNS.map((column) => (
            <section
              key={column}
              aria-label={COLUMN_LABELS[column]}
              className="flex min-w-60 flex-1 flex-col rounded-xl bg-white/80 shadow-lg"
            >
              <header
                className={cn(
                  "flex items-center justify-between rounded-t-xl border-b px-4 py-4",
                  COLUMN_STYLES[column].surface,
                )}
              >
                <h3 className="text-base font-bold text-gray-900">
                  {COLUMN_LABELS[column]}
                </h3>
                <Badge
                  className={cn(
                    "font-semibold tabular-nums",
                    COLUMN_STYLES[column].badge,
                  )}
                >
                  {groups[column].length}
                </Badge>
              </header>
              <Droppable droppableId={column}>
                {(provided, { isDraggingOver }) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={cn(
                      "min-h-48 flex-1 rounded-b-xl p-3 pb-1 transition-colors duration-300",
                      isDraggingOver && COLUMN_STYLES[column].surface,
                    )}
                  >
                    {groups[column].map((application, index) => (
                      <Draggable
                        key={application.id}
                        draggableId={application.id}
                        index={index}
                      >
                        {(draggable, { isDragging }) => (
                          <ApplicationCard
                            application={application}
                            provided={draggable}
                            isDragging={isDragging}
                            onOpen={() =>
                              setEditor({ mode: "edit", id: application.id })
                            }
                          />
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    {groups[column].length === 0 && !isDraggingOver && (
                      <p className="pt-12 text-center text-sm font-medium text-gray-500">
                        Dépose ici
                      </p>
                    )}
                  </div>
                )}
              </Droppable>
            </section>
          ))}
        </div>
      </DragDropContext>

      <Sheet
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
      >
        <SheetContent>
          <SheetHeader className="pr-12">
            <SheetTitle>Comment s&apos;est-elle terminée ?</SheetTitle>
            <SheetDescription>
              {pending?.application.jobTitle}, {pending?.application.company}.
              Ferme ce panneau pour laisser la candidature à sa place.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-2 px-4">
            {OUTCOMES.map((outcome) => (
              <Button
                key={outcome}
                variant="outline"
                onClick={() => close(outcome)}
              >
                {OUTCOME_LABELS[outcome]}
              </Button>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
