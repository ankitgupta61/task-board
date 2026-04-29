// ---------------------------------------------------------------------------
// useTheme — thin wrapper around ThemeContext
// ---------------------------------------------------------------------------

import { useThemeContext } from "../context/ThemeContext";

export function useTheme() {
  return useThemeContext();
}
