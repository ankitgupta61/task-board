// ---------------------------------------------------------------------------
// useTasks — convenience hook wrapping TaskContext
// Provides task-specific derived state and action dispatchers with named APIs
// so components don't need to know about the raw dispatch protocol.
// ---------------------------------------------------------------------------

import { useCallback, useMemo } from "react";
import { useTaskContext } from "../context/TaskContext";
import { useFilterContext } from "../context/FilterContext";
import { useUIContext } from "../context/UIContext";
import type { Task, TaskStatus } from "../types";
import {
  moveTask as moveTaskRequest,
  updateTask as updateTaskRequest,
} from "../services/taskService";
import { applyFilters } from "../utils/filterUtils";
import { filterByStatus, generateId } from "../utils/taskUtils";

type TaskFormData = Omit<
  Task,
  "id" | "createdAt" | "isPending" | "hasExternalUpdate" | "externalUpdatedAt"
>;

function areTasksEquivalent(left: Task, right: Task): boolean {
  return (
    left.title === right.title &&
    left.description === right.description &&
    left.status === right.status &&
    left.priority === right.priority &&
    left.assignee === right.assignee &&
    left.tags.length === right.tags.length &&
    left.tags.every((tag, index) => tag === right.tags[index])
  );
}

function getChangedTaskIds(
  currentTasks: Task[],
  targetTasks: Task[],
): string[] {
  const currentTaskMap = new Map(currentTasks.map((task) => [task.id, task]));
  const targetTaskMap = new Map(targetTasks.map((task) => [task.id, task]));
  const allTaskIds = new Set([
    ...currentTaskMap.keys(),
    ...targetTaskMap.keys(),
  ]);

  return [...allTaskIds].filter((taskId) => {
    const currentTask = currentTaskMap.get(taskId);
    const targetTask = targetTaskMap.get(taskId);

    if (!currentTask || !targetTask) {
      return true;
    }

    return !areTasksEquivalent(currentTask, targetTask);
  });
}

export function useTasks() {
  const {
    tasks,
    dispatch,
    canUndo,
    canRedo,
    nextUndoLabel,
    nextRedoLabel,
    nextUndoEntry,
    nextRedoEntry,
  } = useTaskContext();
  const { filters } = useFilterContext();
  const { addToast } = useUIContext();

  const formatStatusLabel = useCallback((status: TaskStatus) => {
    if (status === "in-progress") {
      return "In Progress";
    }
    return status.charAt(0).toUpperCase() + status.slice(1);
  }, []);

  // Apply active filters — memoised so it only re-runs when tasks or filters change
  const filteredTasks = useMemo(
    () => applyFilters(tasks, filters),
    [tasks, filters],
  );

  // Group filtered tasks by status for column rendering
  const tasksByStatus = useMemo(
    () => ({
      todo: filterByStatus(filteredTasks, "todo"),
      "in-progress": filterByStatus(filteredTasks, "in-progress"),
      done: filterByStatus(filteredTasks, "done"),
    }),
    [filteredTasks],
  );

  const addTask = useCallback(
    (taskData: Omit<Task, "id" | "createdAt">) => {
      const newTask = {
        ...taskData,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };

      dispatch({
        type: "ADD_TASK",
        payload: newTask,
        historyLabel: `Created ${newTask.title}`,
      });
    },
    [dispatch],
  );

  const updateTask = useCallback(
    (task: Task) => {
      dispatch({
        type: "UPDATE_TASK",
        payload: task,
        historyLabel: `Updated ${task.title}`,
      });
    },
    [dispatch],
  );

  const moveTask = useCallback(
    async (taskId: string, newStatus: TaskStatus) => {
      const currentTaskIndex = tasks.findIndex((t) => t.id === taskId);
      const currentTask =
        currentTaskIndex >= 0 ? tasks[currentTaskIndex] : undefined;
      if (
        !currentTask ||
        currentTask.isPending ||
        currentTask.status === newStatus
      ) {
        return;
      }

      const originalStatus = currentTask.status;

      dispatch({
        type: "MOVE_TASK",
        payload: { taskId, newStatus },
        historyLabel: `Moved ${currentTask.title} to ${formatStatusLabel(newStatus)}`,
      });

      dispatch({ type: "SET_PENDING", payload: { taskId, isPending: true } });

      try {
        await moveTaskRequest(taskId, newStatus);
      } catch {
        dispatch({
          type: "ROLLBACK_TASK_POSITION",
          payload: {
            taskId,
            previousStatus: originalStatus,
            previousIndex: currentTaskIndex,
          },
        });
        addToast("Failed to move task. Changes were reverted.", "error");
      } finally {
        dispatch({
          type: "SET_PENDING",
          payload: { taskId, isPending: false },
        });
      }
    },
    [addToast, dispatch, formatStatusLabel, tasks],
  );

  const saveTaskEdits = useCallback(
    async (taskId: string, taskData: TaskFormData) => {
      const currentTask = tasks.find((t) => t.id === taskId);
      if (!currentTask || currentTask.isPending) {
        return;
      }

      dispatch({ type: "SET_PENDING", payload: { taskId, isPending: true } });

      try {
        const updatedTask = await updateTaskRequest({
          ...currentTask,
          ...taskData,
          isPending: false,
          hasExternalUpdate: false,
        });
        dispatch({
          type: "UPDATE_TASK",
          payload: updatedTask,
          historyLabel: `Updated ${updatedTask.title}`,
        });
      } catch {
        addToast("Failed to save task changes. Please try again.", "error");
      } finally {
        dispatch({
          type: "SET_PENDING",
          payload: { taskId, isPending: false },
        });
      }
    },
    [addToast, dispatch, tasks],
  );

  const reorderTask = useCallback(
    async (
      taskId: string,
      newStatus: TaskStatus,
      overTaskId: string | null,
    ) => {
      const currentTask = tasks.find((t) => t.id === taskId);
      if (!currentTask || currentTask.isPending) return;

      const originalStatus = currentTask.status;
      const originalIndex = tasks.findIndex((t) => t.id === taskId);

      dispatch({
        type: "REORDER_TASK",
        payload: { taskId, newStatus, overTaskId },
        historyLabel:
          originalStatus === newStatus
            ? `Reordered ${currentTask.title}`
            : `Moved ${currentTask.title} to ${formatStatusLabel(newStatus)}`,
      });

      // Only call the API when the status actually changes
      if (originalStatus !== newStatus) {
        dispatch({ type: "SET_PENDING", payload: { taskId, isPending: true } });
        try {
          await moveTaskRequest(taskId, newStatus);
        } catch {
          dispatch({
            type: "ROLLBACK_TASK_POSITION",
            payload: {
              taskId,
              previousStatus: originalStatus,
              previousIndex: originalIndex,
            },
          });
          addToast("Failed to move task. Changes were reverted.", "error");
        } finally {
          dispatch({
            type: "SET_PENDING",
            payload: { taskId, isPending: false },
          });
        }
      }
    },
    [addToast, dispatch, formatStatusLabel, tasks],
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      const task = tasks.find((item) => item.id === taskId);
      if (!task) {
        return;
      }

      dispatch({
        type: "DELETE_TASK",
        payload: { taskId },
        historyLabel: `Deleted ${task.title}`,
      });
    },
    [dispatch, tasks],
  );

  const undo = useCallback(() => {
    if (!canUndo || !nextUndoEntry) {
      return;
    }

    const currentTaskMap = new Map(tasks.map((task) => [task.id, task]));
    const changedTaskIds = getChangedTaskIds(tasks, nextUndoEntry.tasks);
    const statusChanges = nextUndoEntry.tasks
      .map((targetTask) => {
        const currentTask = currentTaskMap.get(targetTask.id);
        if (!currentTask || currentTask.status === targetTask.status) {
          return null;
        }
        return { taskId: targetTask.id, targetStatus: targetTask.status };
      })
      .filter((entry): entry is { taskId: string; targetStatus: TaskStatus } =>
        Boolean(entry),
      );

    dispatch({ type: "UNDO" });

    changedTaskIds.forEach((taskId) => {
      dispatch({ type: "SET_PENDING", payload: { taskId, isPending: true } });
    });

    if (statusChanges.length === 0) {
      void new Promise((resolve) => {
        setTimeout(resolve, 2000);
      }).then(() => {
        changedTaskIds.forEach((taskId) => {
          dispatch({
            type: "SET_PENDING",
            payload: { taskId, isPending: false },
          });
        });
      });
      return;
    }

    void Promise.all(
      statusChanges.map(({ taskId, targetStatus }) =>
        moveTaskRequest(taskId, targetStatus),
      ),
    )
      .catch(() => {
        dispatch({ type: "REDO" });
        addToast(
          "Failed to undo task movement. Changes were reverted.",
          "error",
        );
      })
      .finally(() => {
        changedTaskIds.forEach((taskId) => {
          dispatch({
            type: "SET_PENDING",
            payload: { taskId, isPending: false },
          });
        });
      });
  }, [addToast, canUndo, dispatch, nextUndoEntry, tasks]);

  const redo = useCallback(() => {
    if (!canRedo || !nextRedoEntry) {
      return;
    }

    const currentTaskMap = new Map(tasks.map((task) => [task.id, task]));
    const changedTaskIds = getChangedTaskIds(tasks, nextRedoEntry.tasks);
    const statusChanges = nextRedoEntry.tasks
      .map((targetTask) => {
        const currentTask = currentTaskMap.get(targetTask.id);
        if (!currentTask || currentTask.status === targetTask.status) {
          return null;
        }
        return { taskId: targetTask.id, targetStatus: targetTask.status };
      })
      .filter((entry): entry is { taskId: string; targetStatus: TaskStatus } =>
        Boolean(entry),
      );

    dispatch({ type: "REDO" });

    changedTaskIds.forEach((taskId) => {
      dispatch({ type: "SET_PENDING", payload: { taskId, isPending: true } });
    });

    if (statusChanges.length === 0) {
      void new Promise((resolve) => {
        setTimeout(resolve, 2000);
      }).then(() => {
        changedTaskIds.forEach((taskId) => {
          dispatch({
            type: "SET_PENDING",
            payload: { taskId, isPending: false },
          });
        });
      });
      return;
    }

    void Promise.all(
      statusChanges.map(({ taskId, targetStatus }) =>
        moveTaskRequest(taskId, targetStatus),
      ),
    )
      .catch(() => {
        dispatch({ type: "UNDO" });
        addToast(
          "Failed to redo task movement. Changes were reverted.",
          "error",
        );
      })
      .finally(() => {
        changedTaskIds.forEach((taskId) => {
          dispatch({
            type: "SET_PENDING",
            payload: { taskId, isPending: false },
          });
        });
      });
  }, [addToast, canRedo, dispatch, nextRedoEntry, tasks]);

  return {
    tasks,
    filteredTasks,
    tasksByStatus,
    addTask,
    updateTask,
    saveTaskEdits,
    moveTask,
    reorderTask,
    deleteTask,
    undo,
    redo,
    canUndo,
    canRedo,
    nextUndoLabel,
    nextRedoLabel,
  };
}
