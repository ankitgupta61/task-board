// ---------------------------------------------------------------------------
// Column — a droppable Kanban column
//
// Uses @dnd-kit's useDroppable so tasks can be dragged into it.
// Also wraps its task list with SortableContext for reordering within a column.
// The column is memoised — it only re-renders when its own tasks array changes.
// ---------------------------------------------------------------------------

import { memo, useCallback, useRef } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useVirtualizer } from "@tanstack/react-virtual";
import { clsx } from "clsx";
import { TaskCard } from "./TaskCard";
import type { Task, TaskStatus } from "../../types";
import { STATUS_LABELS } from "../../utils/taskUtils";

// Column header accent colours (top border strip)
const COLUMN_HEADER_ACCENT: Record<TaskStatus, string> = {
  todo: "bg-slate-400",
  "in-progress": "bg-blue-500",
  done: "bg-emerald-500",
};

interface ColumnProps {
  status: TaskStatus;
  tasks: Task[];
  /** True when this column is currently the resolved destination during drag */
  isDropTarget?: boolean;
  /** Total task count for this column (pre-filter) — shown when filter is active */
  totalCount?: number;
}

export const Column = memo(function Column({
  status,
  tasks,
  isDropTarget = false,
  totalCount,
}: ColumnProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Make this column a drop target — the id must match the status string
  const { setNodeRef, isOver } = useDroppable({ id: status });

  const setDropZoneRef = useCallback(
    (node: HTMLDivElement | null) => {
      setNodeRef(node);
      scrollRef.current = node;
    },
    [setNodeRef],
  );

  const taskIds = tasks.map((t) => t.id);
  const label = STATUS_LABELS[status];
  const isActiveDropZone = isOver || isDropTarget;

  // Virtualization keeps DOM size proportional to viewport, not list length.
  const rowVirtualizer = useVirtualizer({
    count: tasks.length,
    getScrollElement: () => scrollRef.current,
    getItemKey: (index) => tasks[index]?.id ?? `${status}-${index}`,
    estimateSize: () => 210,
    overscan: 5,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();

  return (
    <section
      aria-label={`${label} column — ${tasks.length} task${tasks.length !== 1 ? "s" : ""}`}
      className="flex h-full min-h-0 w-[84vw] max-w-[24rem] shrink-0 snap-start flex-col sm:w-[72vw] md:w-[52vw] lg:w-auto lg:max-w-none lg:min-w-0 lg:shrink"
    >
      {/* Column header */}
      <div className="mb-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800">
        {/* Accent top strip */}
        <div
          className={clsx(
            "mb-3 h-1 w-10 rounded-full",
            COLUMN_HEADER_ACCENT[status],
          )}
        />
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            {label}
          </h2>
          <div className="flex items-center gap-1.5">
            <span className="flex size-5 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
              {tasks.length}
            </span>
            {/* Show total (unfiltered) count when filters are active */}
            {totalCount !== undefined && totalCount !== tasks.length && (
              <span className="text-xs text-slate-400 dark:text-slate-500">
                / {totalCount}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Drop zone */}
      <div
        ref={setDropZoneRef}
        className={clsx(
          "flex min-h-0 flex-1 flex-col overflow-y-auto rounded-xl p-2 transition-colors",
          // Highlight when a card is dragged over this column
          isActiveDropZone
            ? "bg-blue-50 ring-2 ring-blue-300 dark:bg-blue-900/20 dark:ring-blue-600"
            : "bg-slate-50/50 dark:bg-slate-800/30",
        )}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.length > 0 && (
            <div
              className="relative w-full"
              style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
            >
              {virtualItems.map((virtualItem) => {
                const task = tasks[virtualItem.index];
                if (!task) return null;

                return (
                  <div
                    key={virtualItem.key}
                    data-index={virtualItem.index}
                    ref={rowVirtualizer.measureElement}
                    className="absolute left-0 top-0 w-full pb-3"
                    style={{
                      transform: `translateY(${virtualItem.start}px)`,
                    }}
                  >
                    <TaskCard task={task} />
                  </div>
                );
              })}
            </div>
          )}
        </SortableContext>

        {/* Empty state */}
        {tasks.length === 0 && (
          <div
            className={clsx(
              "flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed py-10",
              isActiveDropZone
                ? "border-blue-400 bg-blue-50 dark:border-blue-600 dark:bg-blue-900/20"
                : "border-slate-200 dark:border-slate-700",
            )}
            aria-hidden="true"
          >
            <div className="text-3xl">
              {status === "todo"
                ? "📋"
                : status === "in-progress"
                  ? "⚡"
                  : "✅"}
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              {isActiveDropZone ? "Drop here" : "No tasks"}
            </p>
          </div>
        )}
      </div>
    </section>
  );
});
