// ---------------------------------------------------------------------------
// Header — top navigation bar with branding, task count, and controls
// ---------------------------------------------------------------------------

import { LayoutDashboard, Plus } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { UndoRedoBar } from "./UndoRedoBar";
import { Button } from "../UI/Button";
import { useUIContext } from "../../context/UIContext";
import { useTaskContext } from "../../context/TaskContext";

export function Header() {
  const { dispatch } = useUIContext();
  const { tasks } = useTaskContext();

  const openCreateModal = () => dispatch({ type: "OPEN_CREATE_MODAL" });

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-screen-2xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-blue-600 dark:bg-blue-500">
            <LayoutDashboard className="size-4 text-white" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-none text-slate-900 dark:text-white sm:text-lg">
              TaskBoard
            </h1>
            <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
              {tasks.length} task{tasks.length !== 1 ? "s" : ""} total
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <UndoRedoBar />
          <ThemeToggle />
          <Button
            onClick={openCreateModal}
            size="sm"
            className="gap-1.5"
            aria-label="Create new task"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">New Task</span>
            <span className="sm:hidden">New</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
