// ---------------------------------------------------------------------------
// General task utility functions
// ---------------------------------------------------------------------------

import type { Task, TaskStatus, Priority } from "../types/task.types";

/** Generate a unique task ID (UUID v4 lite — crypto.randomUUID where available) */
export function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Human-readable label for each status column */
export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "Todo",
  "in-progress": "In Progress",
  done: "Done",
};

/** Ordered list of statuses for column rendering */
export const STATUSES: TaskStatus[] = ["todo", "in-progress", "done"];

/** Human-readable priority labels */
export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

/** Tailwind colour classes for priority badges (light + dark variants) */
export const PRIORITY_COLORS: Record<Priority, string> = {
  low: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  medium:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  high: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300",
};

/** Tailwind colour classes for status badges */
export const STATUS_COLORS: Record<TaskStatus, string> = {
  todo: "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300",
  "in-progress":
    "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  done: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
};

/** Tailwind left-border accent colours per column */
export const COLUMN_ACCENT: Record<TaskStatus, string> = {
  todo: "border-slate-400",
  "in-progress": "border-blue-500",
  done: "border-emerald-500",
};

/** Format an ISO date string to a readable format e.g. "Nov 20, 2024" */
export function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Filter tasks array by status */
export function filterByStatus(tasks: Task[], status: TaskStatus): Task[] {
  return tasks.filter((t) => t.status === status);
}
