import type { Outcome, Priority } from "@/domain/application";
import type { Column } from "@/domain/board";

// Color coding shared by the board and the table.

export const COLUMN_STYLES: Record<Column, { surface: string; badge: string }> =
  {
    saved: {
      surface: "bg-linear-to-br from-gray-50 to-gray-100",
      badge: "bg-gray-100 text-gray-700",
    },
    applied: {
      surface: "bg-linear-to-br from-blue-50 to-blue-100",
      badge: "bg-blue-100 text-blue-700",
    },
    in_progress: {
      surface: "bg-linear-to-br from-yellow-50 to-yellow-100",
      badge: "bg-yellow-100 text-yellow-800",
    },
    interview: {
      surface: "bg-linear-to-br from-purple-50 to-purple-100",
      badge: "bg-purple-100 text-purple-700",
    },
    offer: {
      surface: "bg-linear-to-br from-teal-50 to-teal-100",
      badge: "bg-teal-100 text-teal-800",
    },
    closed: {
      surface: "bg-linear-to-br from-slate-100 to-slate-200",
      badge: "bg-slate-200 text-slate-700",
    },
  };

export const PRIORITY_STYLES: Record<Priority, string> = {
  high: "border-red-200 bg-red-100 text-red-700",
  medium: "border-yellow-200 bg-yellow-100 text-yellow-800",
  low: "border-green-200 bg-green-100 text-green-800",
};

export const OUTCOME_STYLES: Record<Outcome, string> = {
  accepted: "border-teal-200 bg-teal-100 text-teal-800",
  rejected: "border-rose-200 bg-rose-100 text-rose-700",
  withdrawn: "border-slate-200 bg-slate-100 text-slate-700",
};
