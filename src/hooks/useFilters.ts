// ---------------------------------------------------------------------------
// useFilters — named API over FilterContext dispatch
// ---------------------------------------------------------------------------

import { useCallback } from "react";
import { useFilterContext } from "../context/FilterContext";
import type { Priority } from "../types";

export function useFilters() {
  const { filters, dispatch, hasActiveFilters } = useFilterContext();

  const setSearch = useCallback(
    (query: string) => dispatch({ type: "SET_SEARCH", payload: query }),
    [dispatch],
  );

  const setAssignee = useCallback(
    (assignee: string) => dispatch({ type: "SET_ASSIGNEE", payload: assignee }),
    [dispatch],
  );

  const setPriority = useCallback(
    (priority: Priority | "") =>
      dispatch({ type: "SET_PRIORITY", payload: priority }),
    [dispatch],
  );

  const resetFilters = useCallback(
    () => dispatch({ type: "RESET_FILTERS" }),
    [dispatch],
  );

  return {
    filters,
    hasActiveFilters,
    setSearch,
    setAssignee,
    setPriority,
    resetFilters,
  };
}
