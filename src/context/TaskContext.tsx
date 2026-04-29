// ---------------------------------------------------------------------------
// TaskContext — central state management for all tasks
//
// Uses useReducer so that:
//   1. All state transitions are predictable and testable
//   2. The history stack (past/future) enables undo/redo in Part 3-A
//      without any refactoring — just dispatch UNDO / REDO.
//
// History strategy:
//   - Every mutating action (ADD, UPDATE, MOVE, DELETE) saves a snapshot
//     of the *current* tasks array to `past` before applying the change.
//   - `future` is cleared on every new mutation (standard undo/redo pattern).
//   - History depth is capped at MAX_HISTORY_DEPTH (50) to bound memory use.
// ---------------------------------------------------------------------------

import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import type {
  Task,
  TaskStatus,
  TaskAction,
  TaskState,
  HistoryEntry,
} from "../types";
import { mockTasks } from "../utils/mockData";

const MAX_HISTORY_DEPTH = 50;

function pushHistoryEntry(
  history: HistoryEntry[],
  tasks: Task[],
  label: string,
): HistoryEntry[] {
  return [{ tasks, label }, ...history].slice(0, MAX_HISTORY_DEPTH);
}

// ── Reducer ─────────────────────────────────────────────────────────────────

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case "ADD_TASK": {
      const newPast = pushHistoryEntry(
        state.past,
        state.tasks,
        action.historyLabel ?? `Created ${action.payload.title}`,
      );
      return {
        past: newPast,
        future: [],
        tasks: [...state.tasks, action.payload],
      };
    }

    case "UPDATE_TASK": {
      const newPast = pushHistoryEntry(
        state.past,
        state.tasks,
        action.historyLabel ?? `Updated ${action.payload.title}`,
      );
      return {
        past: newPast,
        future: [],
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id ? action.payload : t,
        ),
      };
    }

    case "MOVE_TASK": {
      const { taskId, newStatus } = action.payload;
      const movedTask = state.tasks.find((t) => t.id === taskId);
      if (!movedTask) return state;

      const statusLabel =
        newStatus === "in-progress"
          ? "In Progress"
          : newStatus.charAt(0).toUpperCase() + newStatus.slice(1);
      const newPast = pushHistoryEntry(
        state.past,
        state.tasks,
        action.historyLabel ?? `Moved ${movedTask.title} to ${statusLabel}`,
      );
      return {
        past: newPast,
        future: [],
        tasks: state.tasks.map((t) =>
          t.id === taskId ? { ...t, status: newStatus } : t,
        ),
      };
    }

    case "REORDER_TASK": {
      const { taskId, newStatus, overTaskId } = action.payload;
      const draggedTask = state.tasks.find((t) => t.id === taskId);
      if (!draggedTask) return state;

      const statusLabel =
        newStatus === "in-progress"
          ? "In Progress"
          : newStatus.charAt(0).toUpperCase() + newStatus.slice(1);
      const defaultLabel =
        draggedTask.status === newStatus
          ? `Reordered ${draggedTask.title}`
          : `Moved ${draggedTask.title} to ${statusLabel}`;
      const newPast = pushHistoryEntry(
        state.past,
        state.tasks,
        action.historyLabel ?? defaultLabel,
      );

      const updatedTask = { ...draggedTask, status: newStatus };
      const tasksWithoutDragged = state.tasks.filter((t) => t.id !== taskId);

      let insertIndex: number;
      if (overTaskId) {
        // Insert before the card being hovered over
        const overIdx = tasksWithoutDragged.findIndex(
          (t) => t.id === overTaskId,
        );
        insertIndex = overIdx === -1 ? tasksWithoutDragged.length : overIdx;
      } else {
        // Append after the last task in the target column
        const lastInColumnIdx = tasksWithoutDragged.reduce(
          (last, t, i) => (t.status === newStatus ? i : last),
          -1,
        );
        insertIndex =
          lastInColumnIdx === -1
            ? tasksWithoutDragged.length
            : lastInColumnIdx + 1;
      }

      return {
        past: newPast,
        future: [],
        tasks: [
          ...tasksWithoutDragged.slice(0, insertIndex),
          updatedTask,
          ...tasksWithoutDragged.slice(insertIndex),
        ],
      };
    }

    case "DELETE_TASK": {
      const deletedTask = state.tasks.find(
        (t) => t.id === action.payload.taskId,
      );
      if (!deletedTask) return state;

      const newPast = pushHistoryEntry(
        state.past,
        state.tasks,
        action.historyLabel ?? `Deleted ${deletedTask.title}`,
      );
      return {
        past: newPast,
        future: [],
        tasks: state.tasks.filter((t) => t.id !== action.payload.taskId),
      };
    }

    // Part 2: revert failed optimistic move without writing to history
    case "ROLLBACK_TASK_POSITION": {
      const { taskId, previousStatus, previousIndex } = action.payload;
      const taskToRestore = state.tasks.find((t) => t.id === taskId);
      if (!taskToRestore) return state;

      const tasksWithoutTarget = state.tasks.filter((t) => t.id !== taskId);
      const restoreIndex = Math.min(
        Math.max(previousIndex, 0),
        tasksWithoutTarget.length,
      );

      return {
        ...state,
        tasks: [
          ...tasksWithoutTarget.slice(0, restoreIndex),
          {
            ...taskToRestore,
            status: previousStatus,
          },
          ...tasksWithoutTarget.slice(restoreIndex),
        ],
      };
    }

    // Part 2: mark a task as pending (optimistic update in-flight)
    case "SET_PENDING": {
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.taskId
            ? { ...t, isPending: action.payload.isPending }
            : t,
        ),
      };
    }

    // Part 2: apply an external (simulated remote) update without touching history
    case "EXTERNAL_UPDATE": {
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id
            ? {
                ...action.payload,
                hasExternalUpdate: true,
                externalUpdatedAt:
                  action.payload.externalUpdatedAt ?? new Date().toISOString(),
              }
            : t,
        ),
      };
    }

    // Part 2: clear external update marker once the conflict is resolved
    case "CLEAR_EXTERNAL_UPDATE": {
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.taskId
            ? {
                ...t,
                hasExternalUpdate: false,
                externalUpdatedAt: undefined,
              }
            : t,
        ),
      };
    }

    // Part 3-A: Undo — restore the most recent past snapshot
    case "UNDO": {
      if (state.past.length === 0) return state;
      const [previousEntry, ...remainingPast] = state.past;
      return {
        past: remainingPast,
        future: pushHistoryEntry(
          state.future,
          state.tasks,
          previousEntry.label,
        ),
        tasks: previousEntry.tasks,
      };
    }

    // Part 3-A: Redo — restore the most recent future snapshot
    case "REDO": {
      if (state.future.length === 0) return state;
      const [nextEntry, ...remainingFuture] = state.future;
      return {
        past: pushHistoryEntry(state.past, state.tasks, nextEntry.label),
        future: remainingFuture,
        tasks: nextEntry.tasks,
      };
    }

    default:
      return state;
  }
}

// ── Context value shape ──────────────────────────────────────────────────────

interface TaskContextValue {
  tasks: Task[];
  dispatch: React.Dispatch<TaskAction>;
  /** True if there's at least one past snapshot to undo to (Part 3-A) */
  canUndo: boolean;
  /** True if there's at least one future snapshot to redo (Part 3-A) */
  canRedo: boolean;
  /** Human-readable action label for the next undo operation */
  nextUndoLabel: string | null;
  /** Human-readable action label for the next redo operation */
  nextRedoLabel: string | null;
  /** Full snapshot for the next undo operation */
  nextUndoEntry: HistoryEntry | null;
  /** Full snapshot for the next redo operation */
  nextRedoEntry: HistoryEntry | null;
  /** Convenience: get tasks filtered by status */
  getTasksByStatus: (status: TaskStatus) => Task[];
}

const TaskContext = createContext<TaskContextValue | null>(null);

// ── Provider ─────────────────────────────────────────────────────────────────

interface TaskProviderProps {
  children: ReactNode;
  initialTasks?: Task[];
}

export function TaskProvider({ children, initialTasks }: TaskProviderProps) {
  const [state, dispatch] = useReducer(taskReducer, {
    tasks: initialTasks ?? mockTasks,
    past: [],
    future: [],
  });

  // Memoised to avoid creating a new function reference on every render
  const getTasksByStatus = useCallback(
    (status: TaskStatus) => state.tasks.filter((t) => t.status === status),
    [state.tasks],
  );

  // Memoized provider value prevents unrelated renders from propagating.
  const value = useMemo<TaskContextValue>(
    () => ({
      tasks: state.tasks,
      dispatch,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
      nextUndoLabel: state.past[0]?.label ?? null,
      nextRedoLabel: state.future[0]?.label ?? null,
      nextUndoEntry: state.past[0] ?? null,
      nextRedoEntry: state.future[0] ?? null,
      getTasksByStatus,
    }),
    [dispatch, getTasksByStatus, state.future, state.past, state.tasks],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useTaskContext(): TaskContextValue {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error("useTaskContext must be used within a TaskProvider");
  }
  return ctx;
}
