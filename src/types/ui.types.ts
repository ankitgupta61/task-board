// ---------------------------------------------------------------------------
// UI-level types (toasts, modals, theme)
// Toast system is stubbed here so Part 2 can wire it up with no type changes.
// ---------------------------------------------------------------------------

export type ToastVariant = "success" | "error" | "info" | "warning";

export interface Toast {
  id: string;
  message: string;
  variant: ToastVariant;
  /** Auto-dismiss after this many ms (default 5000) */
  duration?: number;
}

export interface UIState {
  /** Queue of active toasts */
  toasts: Toast[];
  /** ID of the task currently open in the edit modal (null = closed) */
  editingTaskId: string | null;
  /** Whether the "create task" modal is open */
  isCreateModalOpen: boolean;
}

export type UIAction =
  | { type: "ADD_TOAST"; payload: Toast }
  | { type: "REMOVE_TOAST"; payload: { id: string } }
  | { type: "OPEN_CREATE_MODAL" }
  | { type: "CLOSE_CREATE_MODAL" }
  | { type: "OPEN_EDIT_MODAL"; payload: { taskId: string } }
  | { type: "CLOSE_EDIT_MODAL" };

export type Theme = "light" | "dark";


