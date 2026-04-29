// ---------------------------------------------------------------------------
// Filter-related types
// Designed to be extended into compound AND/OR queries in Part 3-B without
// breaking Part 1 consumers.
// ---------------------------------------------------------------------------

import type { Priority, TaskStatus } from "./task.types";

export interface FilterState {
  searchQuery: string;
  assignee: string; // '' means "all"
  priority: Priority | ""; // '' means "all"
  status: TaskStatus | ""; // '' means "all" — used in Part 2+ for advanced filter
}

export type FilterAction =
  | { type: "SET_SEARCH"; payload: string }
  | { type: "SET_ASSIGNEE"; payload: string }
  | { type: "SET_PRIORITY"; payload: Priority | "" }
  | { type: "SET_STATUS"; payload: TaskStatus | "" }
  | { type: "RESET_FILTERS" };
