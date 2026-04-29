// ---------------------------------------------------------------------------
// TaskCard — displays a single task with all its metadata
//
// Performance notes:
//   - Wrapped in React.memo so it only re-renders when its own task prop changes.
//   - useSortable from @dnd-kit provides drag handle + ARIA attributes.
//   - The card becomes semi-transparent while being dragged (isDragging).
// ---------------------------------------------------------------------------

import { memo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Calendar, Tag, Loader2, Pencil } from "lucide-react";
import { clsx } from "clsx";
import { Badge } from "../UI/Badge";
import type { Task } from "../../types";
import { useUIContext } from "../../context/UIContext";
import {
  PRIORITY_COLORS,
  PRIORITY_LABELS,
  formatDate,
} from "../../utils/taskUtils";

interface TaskCardProps {
  task: Task;
  /** True when this card is rendered inside the DragOverlay (no sortable hooks) */
  isDragOverlay?: boolean;
}

export const TaskCard = memo(function TaskCard({
  task,
  isDragOverlay = false,
}: TaskCardProps) {
  const { dispatch } = useUIContext();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    // Disabled for the overlay ghost — it uses the real task's position
    disabled: isDragOverlay || Boolean(task.isPending),
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  function handleEditTask() {
    dispatch({ type: "OPEN_EDIT_MODAL", payload: { taskId: task.id } });
  }

  return (
    <article
      ref={setNodeRef}
      style={style}
      data-dragging={isDragging ? "true" : undefined}
      className={clsx(
        "group relative rounded-xl border bg-white p-4 shadow-sm",
        "dark:border-slate-700 dark:bg-slate-800",
        // Dragging state — ghost card stays in place, this copy fades
        isDragging && "opacity-40 ring-2 ring-blue-500",
        // Overlay copy — elevated shadow
        isDragOverlay && "rotate-1 shadow-xl ring-2 ring-blue-400",
        // Hover — subtle lift
        !isDragging &&
          !isDragOverlay &&
          "hover:shadow-md hover:-translate-y-0.5 transition-[transform,shadow]",
        // Pending state (Part 2)
        task.isPending && "opacity-70",
      )}
    >
      {/* Drag handle */}
      <button
        type="button"
        onClick={handleEditTask}
        disabled={Boolean(task.isPending)}
        aria-label={`Edit task: ${task.title}`}
        className={clsx(
          "absolute right-8 top-2 cursor-pointer rounded p-1",
          "text-slate-300 opacity-0 transition-opacity",
          "group-hover:opacity-100",
          "dark:text-slate-600 dark:group-hover:text-slate-400",
          task.isPending && "cursor-not-allowed opacity-50",
          "focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
        )}
      >
        <Pencil className="size-3.5" aria-hidden="true" />
      </button>

      <button
        {...attributes}
        {...listeners}
        type="button"
        disabled={Boolean(task.isPending)}
        aria-label={`Drag task: ${task.title}`}
        className={clsx(
          "absolute right-2 top-2 cursor-grab rounded p-1",
          "text-slate-300 opacity-0 transition-opacity",
          "group-hover:opacity-100 active:cursor-grabbing",
          "dark:text-slate-600 dark:group-hover:text-slate-400",
          task.isPending && "cursor-not-allowed opacity-50",
          "focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
        )}
      >
        <GripVertical className="size-4" aria-hidden="true" />
      </button>

      {/* Priority badge */}
      <div className="mb-2.5 flex items-start gap-2 pr-6">
        <Badge className={PRIORITY_COLORS[task.priority]}>
          {PRIORITY_LABELS[task.priority]}
        </Badge>
      </div>

      {/* Pending overlay — centred spinner while an async save is in-flight */}
      {task.isPending && (
        <div
          className="absolute inset-0 flex items-center justify-center rounded-xl bg-white/60 dark:bg-slate-800/60"
          aria-label="Update in progress"
        >
          <Loader2 className="size-6 animate-spin text-blue-500" />
        </div>
      )}

      {/* Title */}
      <h3 className="mb-1 text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
        {task.title}
      </h3>

      {/* Description */}
      <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        {task.description}
      </p>

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1" aria-label="Tags">
          {task.tags.slice(0, 3).map((tag) => (
            <Badge
              key={tag}
              variant="outline"
              className="border-slate-200 text-slate-500 dark:border-slate-600 dark:text-slate-400"
            >
              <Tag className="mr-0.5 size-2.5" aria-hidden="true" />
              {tag}
            </Badge>
          ))}
          {task.tags.length > 3 && (
            <Badge
              variant="outline"
              className="border-slate-200 text-slate-400 dark:border-slate-600"
            >
              +{task.tags.length - 3}
            </Badge>
          )}
        </div>
      )}

      {/* Footer: assignee + date */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-700">
        <div className="flex items-center gap-1 min-w-0">
          {/* Assignee avatar — initials */}
          <span
            className="flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[9px] font-bold uppercase text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
            aria-hidden="true"
          >
            {task.assignee
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)}
          </span>
          <span className="truncate text-xs text-slate-500 dark:text-slate-400">
            {task.assignee}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
          <Calendar className="size-3" aria-hidden="true" />
          <time dateTime={task.createdAt}>{formatDate(task.createdAt)}</time>
        </div>
      </div>
    </article>
  );
});
