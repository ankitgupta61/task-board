// ---------------------------------------------------------------------------
// UIContext - toast notifications + modal open/close state
// ---------------------------------------------------------------------------

import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import type { UIState, UIAction, Toast, ToastVariant } from "../types";
import { generateId } from "../utils/taskUtils";

const DEFAULT_TOAST_DURATION_MS = 5000;

const initialState: UIState = {
  toasts: [],
  editingTaskId: null,
  isCreateModalOpen: false,
};

function uiReducer(state: UIState, action: UIAction): UIState {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [...state.toasts, action.payload],
      };
    case "REMOVE_TOAST":
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.payload.id),
      };
    case "OPEN_CREATE_MODAL":
      return { ...state, isCreateModalOpen: true };
    case "CLOSE_CREATE_MODAL":
      return { ...state, isCreateModalOpen: false };
    case "OPEN_EDIT_MODAL":
      return { ...state, editingTaskId: action.payload.taskId };
    case "CLOSE_EDIT_MODAL":
      return { ...state, editingTaskId: null };
    default:
      return state;
  }
}

interface UIContextValue {
  toasts: Toast[];
  isCreateModalOpen: boolean;
  editingTaskId: string | null;
  dispatch: React.Dispatch<UIAction>;
  /** Convenience helper - adds a toast and auto-removes after duration */
  addToast: (
    message: string,
    variant?: ToastVariant,
    duration?: number,
  ) => void;
  removeToast: (id: string) => void;
}

const UIContext = createContext<UIContextValue | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(uiReducer, initialState);

  const removeToast = useCallback((id: string) => {
    dispatch({ type: "REMOVE_TOAST", payload: { id } });
  }, []);

  const addToast = useCallback(
    (
      message: string,
      variant: ToastVariant = "info",
      duration = DEFAULT_TOAST_DURATION_MS,
    ) => {
      const id = generateId();
      dispatch({
        type: "ADD_TOAST",
        payload: { id, message, variant, duration },
      });
      // Auto-dismiss is handled inside ToastItem to support hover-pause.
    },
    [],
  );

  const value = useMemo(
    () => ({
      toasts: state.toasts,
      isCreateModalOpen: state.isCreateModalOpen,
      editingTaskId: state.editingTaskId,
      dispatch,
      addToast,
      removeToast,
    }),
    [
      addToast,
      dispatch,
      removeToast,
      state.editingTaskId,
      state.isCreateModalOpen,
      state.toasts,
    ],
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUIContext(): UIContextValue {
  const ctx = useContext(UIContext);
  if (!ctx) {
    throw new Error("useUIContext must be used within a UIProvider");
  }
  return ctx;
}
