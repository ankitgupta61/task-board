import { useEffect } from "react";
import { useTasks } from "./useTasks";

function shouldIgnoreShortcut(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName.toLowerCase();
  return (
    target.isContentEditable ||
    tagName === "input" ||
    tagName === "textarea" ||
    tagName === "select"
  );
}

export function useUndoRedoShortcuts() {
  const { undo, redo, canUndo, canRedo } = useTasks();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isUndoRedoKey = event.key.toLowerCase() === "z";
      if (!isUndoRedoKey) {
        return;
      }

      if (!(event.ctrlKey || event.metaKey)) {
        return;
      }

      if (shouldIgnoreShortcut(event.target)) {
        return;
      }

      const wantsRedo = event.shiftKey;

      if (wantsRedo && !canRedo) {
        return;
      }

      if (!wantsRedo && !canUndo) {
        return;
      }

      event.preventDefault();

      if (wantsRedo) {
        redo();
        return;
      }

      undo();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [canRedo, canUndo, redo, undo]);
}
