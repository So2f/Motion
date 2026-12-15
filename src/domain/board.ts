import { STAGES, type Application } from "./application";

/** One column per stage, plus one for finished applications, whatever their outcome. */
export const COLUMNS = [...STAGES, "closed"] as const;
export type Column = (typeof COLUMNS)[number];

export function columnOf({
  stage,
  outcome,
}: Pick<Application, "stage" | "outcome">): Column {
  return outcome ? "closed" : stage;
}

export function groupByColumn(
  applications: Application[],
): Record<Column, Application[]> {
  const groups: Record<Column, Application[]> = {
    saved: [],
    applied: [],
    in_progress: [],
    interview: [],
    offer: [],
    closed: [],
  };
  for (const application of [...applications].sort(
    (a, b) => a.position - b.position,
  )) {
    groups[columnOf(application)].push(application);
  }
  return groups;
}

/** Sort key to insert a card at `index` in a column that does not contain it. */
export function positionAt(column: Application[], index: number): number {
  const before = column[index - 1]?.position;
  const after = column[index]?.position;
  if (before === undefined && after === undefined) return 0;
  if (before === undefined) return after! - 1;
  if (after === undefined) return before + 1;
  return (before + after) / 2;
}
