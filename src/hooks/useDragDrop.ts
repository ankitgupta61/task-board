// ---------------------------------------------------------------------------
// useDragDrop — encapsulates all @dnd-kit DnD logic
// Returns the props/handlers needed by Board and Column components.
// The active task state is used to render the DragOverlay.
// ---------------------------------------------------------------------------

import { useState, useCallback, useMemo } from "react";
import type {
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from "@dnd-kit/core";
import type { Task, TaskStatus } from "../types";
import { useTasks } from "./useTasks";
import { STATUSES } from "../utils/taskUtils";

export function useDragDrop() {
  const { tasks, reorderTask } = useTasks();
  // Track which task card is currently being dragged (for DragOverlay)
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  // Track the resolved destination column while dragging (for column highlight)
  const [dropTargetStatus, setDropTargetStatus] = useState<TaskStatus | null>(
    null,
  );

  const statusSet = useMemo(() => new Set<TaskStatus>(STATUSES), []);

  const taskById = useMemo(
    () => new Map(tasks.map((task) => [task.id, task])),
    [tasks],
  );

  const statusByTaskId = useMemo(
    () => new Map(tasks.map((task) => [task.id, task.status])),
    [tasks],
  );

  const resolveDropStatus = useCallback(
    (overId: string): TaskStatus | undefined => {
      if (statusSet.has(overId as TaskStatus)) {
        return overId as TaskStatus;
      }

      return statusByTaskId.get(overId);
    },
    [statusByTaskId, statusSet],
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const task = taskById.get(event.active.id as string);
      if (task?.isPending) {
        setActiveTask(null);
        setDropTargetStatus(null);
        return;
      }
      setActiveTask(task ?? null);
      setDropTargetStatus(null);
    },
    [taskById],
  );

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      if (!event.over) {
        setDropTargetStatus(null);
        return;
      }

      const overId = event.over.id as string;
      const status = resolveDropStatus(overId);
      setDropTargetStatus(status ?? null);
    },
    [resolveDropStatus],
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveTask(null);
      setDropTargetStatus(null);
      const { active, over } = event;
      if (!over) return;

      const taskId = active.id as string;
      const overId = over.id as string;

      const newStatus = resolveDropStatus(overId);
      if (!newStatus) return;

      const task = taskById.get(taskId);
      if (!task) return;
      if (task.isPending) return;

      // If dropped directly on a column (not on a card), overTaskId is null → append at end
      const overTaskId = statusSet.has(overId as TaskStatus) ? null : overId;

      void reorderTask(taskId, newStatus, overTaskId);
    },
    [reorderTask, resolveDropStatus, statusSet, taskById],
  );

  const handleDragCancel = useCallback(() => {
    setActiveTask(null);
    setDropTargetStatus(null);
  }, []);

  return {
    activeTask,
    dropTargetStatus,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDragCancel,
  };
}
