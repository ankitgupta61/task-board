import { Redo2, Undo2 } from "lucide-react";
import { Button } from "../UI/Button";
import { useTasks } from "../../hooks/useTasks";

export function UndoRedoBar() {
  const { canUndo, canRedo, undo, redo, nextUndoLabel, nextRedoLabel } =
    useTasks();

  return (
    <div
      className="hidden items-center gap-1.5 sm:flex"
      aria-label="Undo and redo controls"
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={undo}
        disabled={!canUndo}
        title={
          nextUndoLabel
            ? `Undo: ${nextUndoLabel} (Ctrl/Cmd+Z)`
            : "Undo (Ctrl/Cmd+Z)"
        }
        aria-label={
          nextUndoLabel ? `Undo ${nextUndoLabel}` : "Undo last action"
        }
      >
        <Undo2 className="size-3.5" aria-hidden="true" />
        Undo
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={redo}
        disabled={!canRedo}
        title={
          nextRedoLabel
            ? `Redo: ${nextRedoLabel} (Ctrl/Cmd+Shift+Z)`
            : "Redo (Ctrl/Cmd+Shift+Z)"
        }
        aria-label={
          nextRedoLabel ? `Redo ${nextRedoLabel}` : "Redo last action"
        }
      >
        <Redo2 className="size-3.5" aria-hidden="true" />
        Redo
      </Button>
      <span className="ml-1 hidden max-w-56 truncate text-xs text-slate-500 dark:text-slate-400 lg:block">
        {canUndo
          ? `Next undo: ${nextUndoLabel}`
          : canRedo
            ? `Next redo: ${nextRedoLabel}`
            : "No history yet"}
      </span>
    </div>
  );
}
