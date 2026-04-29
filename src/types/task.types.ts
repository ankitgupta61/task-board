// ---------------------------------------------------------------------------
// Core domain types for the Task Board
// These are intentionally designed to support Part 2 (optimistic updates,
// external changes) and Part 3-A (undo/redo history) without refactoring.
// ---------------------------------------------------------------------------

export type TaskStatus = "todo" | "in-progress" | "done";

export type Priority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  assignee: string;
  tags: string[];
  createdAt: string; // ISO 8601
  /** Part 2: tracks if an optimistic update is pending for this task */
  isPending?: boolean;
  /** Part 2: set when an external (simulated) update has come in */
  hasExternalUpdate?: boolean;
  /** Part 2: timestamp for latest external (simulated) update */
  externalUpdatedAt?: string;
}

export interface HistoryEntry {
  tasks: Task[];
  label: string;
}

// ---------------------------------------------------------------------------
// Reducer action types
// All mutating actions push to the history stack (Part 3-A undo/redo ready).
// UNDO / REDO stubs are defined now; they'll be wired to keyboard shortcuts
// in Part 3-A.
// ---------------------------------------------------------------------------

export type TaskAction =
  | { type: "ADD_TASK"; payload: Task; historyLabel?: string }
  | { type: "UPDATE_TASK"; payload: Task; historyLabel?: string }
  | {
      type: "MOVE_TASK";
      payload: { taskId: string; newStatus: TaskStatus };
      historyLabel?: string;
    }
  | {
      type: "REORDER_TASK";
      payload: {
        taskId: string;
        newStatus: TaskStatus;
        /** ID of the task to insert before, or null to append at end of column */
        overTaskId: string | null;
      };
      historyLabel?: string;
    }
  | { type: "DELETE_TASK"; payload: { taskId: string }; historyLabel?: string }
  | {
      type: "ROLLBACK_TASK_POSITION";
      payload: {
        taskId: string;
        previousStatus: TaskStatus;
        previousIndex: number;
      };
    }
  /** Part 2: mark a task as pending (optimistic update in-flight) */
  | { type: "SET_PENDING"; payload: { taskId: string; isPending: boolean } }
  /** Part 2: apply an external (simulated remote) update */
  | { type: "EXTERNAL_UPDATE"; payload: Task }
  /** Part 2: clear the external update marker after reconciliation */
  | { type: "CLEAR_EXTERNAL_UPDATE"; payload: { taskId: string } }
  /** Part 3-A: Undo the last action */
  | { type: "UNDO" }
  /** Part 3-A: Redo the last undone action */
  | { type: "REDO" };

// State shape that supports undo/redo (Part 3-A)
export interface TaskState {
  tasks: Task[];
  /** Snapshots of past task arrays — supports undo (max 50) */
  past: HistoryEntry[];
  /** Snapshots of future task arrays — supports redo */
  future: HistoryEntry[];
}
