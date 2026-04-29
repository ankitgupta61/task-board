// ---------------------------------------------------------------------------
// FilterBar — container for all filter controls
// Reads filter state and dispatches changes; memoised to avoid unnecessary
// re-renders when only tasks change (not filter state).
// ---------------------------------------------------------------------------

import { memo, useMemo } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { useFilters } from "../../hooks/useFilters";
import { useTaskContext } from "../../context/TaskContext";
import { getUniqueAssignees } from "../../utils/filterUtils";
import { PRIORITY_LABELS } from "../../utils/taskUtils";
import { Button } from "../UI/Button";
import type { Priority } from "../../types";
import { clsx } from "clsx";

export const FilterBar = memo(function FilterBar() {
  const {
    filters,
    hasActiveFilters,
    setSearch,
    setAssignee,
    setPriority,
    resetFilters,
  } = useFilters();
  const { tasks } = useTaskContext();

  // Derive unique assignees from the full (unfiltered) task list
  const assignees = useMemo(() => getUniqueAssignees(tasks), [tasks]);

  const priorities: Array<{ value: Priority | ""; label: string }> = [
    { value: "", label: "All priorities" },
    { value: "high", label: PRIORITY_LABELS.high },
    { value: "medium", label: PRIORITY_LABELS.medium },
    { value: "low", label: PRIORITY_LABELS.low },
  ];

  return (
    <div className="border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
        {/* Icon */}
        <SlidersHorizontal
          className="hidden size-4 shrink-0 text-slate-400 sm:block"
          aria-hidden="true"
        />

        {/* Search */}
        <div className="relative flex-1 min-w-[180px] max-w-sm">
          <Search
            className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder="Search tasks…"
            value={filters.searchQuery}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search tasks by title, description or tag"
            className={clsx(
              "w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm",
              "placeholder:text-slate-400",
              "focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30",
              "dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500",
              "dark:focus:border-blue-400 dark:focus:ring-blue-400/30",
            )}
          />
        </div>

        {/* Assignee */}
        <select
          value={filters.assignee}
          onChange={(e) => setAssignee(e.target.value)}
          aria-label="Filter by assignee"
          className={clsx(
            "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm",
            "focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30",
            "dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200",
            "dark:focus:border-blue-400 dark:focus:ring-blue-400/30",
          )}
        >
          <option value="">All assignees</option>
          {assignees.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        {/* Priority */}
        <select
          value={filters.priority}
          onChange={(e) => setPriority(e.target.value as Priority | "")}
          aria-label="Filter by priority"
          className={clsx(
            "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm",
            "focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30",
            "dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200",
            "dark:focus:border-blue-400 dark:focus:ring-blue-400/30",
          )}
        >
          {priorities.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>

        {/* Clear filters */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            aria-label="Clear all filters"
          >
            <X className="size-3.5" aria-hidden="true" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
});
