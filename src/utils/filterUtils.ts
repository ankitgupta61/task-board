// ---------------------------------------------------------------------------
// Filter utility functions
// Pure functions — no side effects. Designed for composability so Part 3-B
// can extend these into compound AND/OR query evaluation.
// ---------------------------------------------------------------------------

import type { Task } from "../types/task.types";
import type { FilterState } from "../types/filter.types";

/**
 * Returns true if the task title or description contains the search query
 * (case-insensitive, trims whitespace).
 */
function matchesSearch(task: Task, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.toLowerCase().trim();
  return (
    task.title.toLowerCase().includes(q) ||
    task.description.toLowerCase().includes(q) ||
    task.tags.some((tag) => tag.toLowerCase().includes(q))
  );
}

/**
 * Returns true if the task matches the selected assignee filter.
 * Empty string means "all assignees".
 */
function matchesAssignee(task: Task, assignee: string): boolean {
  if (!assignee) return true;
  return task.assignee === assignee;
}

/**
 * Returns true if the task matches the selected priority filter.
 * Empty string means "all priorities".
 */
function matchesPriority(task: Task, priority: string): boolean {
  if (!priority) return true;
  return task.priority === priority;
}

/**
 * Returns true if the task matches the selected status filter.
 * Empty string means "all statuses".
 */
function matchesStatus(task: Task, status: string): boolean {
  if (!status) return true;
  return task.status === status;
}

/**
 * Apply all active filters to a task array.
 * The pipeline is: search → assignee → priority
 * This order is intentional: search is most discriminating and
 * short-circuits early for large lists (Part 2 with 1000+ tasks).
 */
export function applyFilters(tasks: Task[], filters: FilterState): Task[] {
  if (
    !filters.searchQuery.trim() &&
    !filters.assignee &&
    !filters.priority &&
    !filters.status
  ) {
    return tasks;
  }

  return tasks.filter(
    (task) =>
      matchesSearch(task, filters.searchQuery) &&
      matchesAssignee(task, filters.assignee) &&
      matchesPriority(task, filters.priority) &&
      matchesStatus(task, filters.status),
  );
}

/**
 * Derive the unique set of assignees from the current task list.
 * Used to populate the assignee filter dropdown dynamically.
 */
export function getUniqueAssignees(tasks: Task[]): string[] {
  return Array.from(new Set(tasks.map((t) => t.assignee))).sort();
}
