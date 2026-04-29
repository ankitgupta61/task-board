// ---------------------------------------------------------------------------
// FilterContext — manages all active filter state
// Kept separate from TaskContext so filter state changes don't cause the
// entire task tree to re-render (only FilterBar + Board consumers).
// ---------------------------------------------------------------------------

import React, {
  createContext,
  useContext,
  useReducer,
  useMemo,
  type ReactNode,
} from "react";
import type { FilterState, FilterAction, Priority, TaskStatus } from "../types";

const initialState: FilterState = {
  searchQuery: "",
  assignee: "",
  priority: "",
  status: "",
};

function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case "SET_SEARCH":
      return { ...state, searchQuery: action.payload };
    case "SET_ASSIGNEE":
      return { ...state, assignee: action.payload };
    case "SET_PRIORITY":
      return { ...state, priority: action.payload as Priority | "" };
    case "SET_STATUS":
      return { ...state, status: action.payload as TaskStatus | "" };
    case "RESET_FILTERS":
      return initialState;
    default:
      return state;
  }
}

interface FilterContextValue {
  filters: FilterState;
  dispatch: React.Dispatch<FilterAction>;
  /** True when any filter is active (used to show a "Clear filters" button) */
  hasActiveFilters: boolean;
}

const FilterContext = createContext<FilterContextValue | null>(null);

export function FilterProvider({ children }: { children: ReactNode }) {
  const [filters, dispatch] = useReducer(filterReducer, initialState);

  const hasActiveFilters =
    filters.searchQuery !== "" ||
    filters.assignee !== "" ||
    filters.priority !== "" ||
    filters.status !== "";

  const value = useMemo(
    () => ({ filters, dispatch, hasActiveFilters }),
    [dispatch, filters, hasActiveFilters],
  );

  return (
    <FilterContext.Provider value={value}>{children}</FilterContext.Provider>
  );
}

export function useFilterContext(): FilterContextValue {
  const ctx = useContext(FilterContext);
  if (!ctx) {
    throw new Error("useFilterContext must be used within a FilterProvider");
  }
  return ctx;
}
