// ---------------------------------------------------------------------------
// TaskModal - wraps TaskForm in the Modal component
// Reads/writes isCreateModalOpen from UIContext.
// ---------------------------------------------------------------------------

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Modal } from "../UI/Modal";
import { Button } from "../UI/Button";
import { TaskForm, type TaskFormData } from "./TaskForm";
import { useUIContext } from "../../context/UIContext";
import { useTaskContext } from "../../context/TaskContext";
import { useTasks } from "../../hooks/useTasks";
import type { Task } from "../../types";

type ConflictField =
  | "title"
  | "description"
  | "status"
  | "priority"
  | "assignee"
  | "tags";

const CONFLICT_FIELDS: ConflictField[] = [
  "title",
  "description",
  "status",
  "priority",
  "assignee",
  "tags",
];

const FIELD_LABELS: Record<ConflictField, string> = {
  title: "Title",
  description: "Description",
  status: "Status",
  priority: "Priority",
  assignee: "Assignee",
  tags: "Tags",
};

function toTaskFormData(task: Task): TaskFormData {
  return {
    title: task.title,
    description: task.description,
    assignee: task.assignee,
    priority: task.priority,
    status: task.status,
    tags: task.tags,
  };
}

function getFieldRawValue(task: Task, field: ConflictField): string {
  if (field === "tags") {
    return task.tags.join(", ");
  }

  return String(task[field]);
}

function formatConflictValue(field: ConflictField, value: string): string {
  if (!value.trim()) {
    return field === "tags" ? "No tags" : "Not set";
  }

  if (field === "status" && value === "in-progress") {
    return "In Progress";
  }

  if (field === "priority") {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  return value;
}

export function TaskModal() {
  const {
    isCreateModalOpen,
    editingTaskId,
    dispatch: uiDispatch,
    addToast,
  } = useUIContext();
  const { dispatch: taskDispatch } = useTaskContext();
  const { addTask, saveTaskEdits, tasks } = useTasks();

  const editingTask = useMemo(
    () => tasks.find((task) => task.id === editingTaskId) ?? null,
    [editingTaskId, tasks],
  );

  const [conflictTask, setConflictTask] = useState<Task | null>(null);
  const [localConflictTask, setLocalConflictTask] = useState<Task | null>(null);
  const [formOverrideData, setFormOverrideData] = useState<TaskFormData | null>(
    null,
  );
  const [formResetToken, setFormResetToken] = useState(0);

  const activeEditTaskIdRef = useRef<string | null>(null);
  const initialEditSnapshotRef = useRef<Task | null>(null);
  const lastConflictMarkerRef = useRef<string | null>(null);
  const latestLocalSnapshotRef = useRef<Task | null>(null);

  const isEditMode = Boolean(editingTask);
  const isOpen = isCreateModalOpen || isEditMode;

  useEffect(() => {
    if (!editingTaskId) {
      activeEditTaskIdRef.current = null;
      initialEditSnapshotRef.current = null;
      return;
    }

    if (editingTask && activeEditTaskIdRef.current !== editingTaskId) {
      activeEditTaskIdRef.current = editingTaskId;
      if (!editingTask.hasExternalUpdate) {
        initialEditSnapshotRef.current = editingTask;
        latestLocalSnapshotRef.current = editingTask;
      }
    }
  }, [editingTask, editingTaskId]);

  useEffect(() => {
    if (editingTask && !editingTask.hasExternalUpdate) {
      latestLocalSnapshotRef.current = editingTask;
    }
  }, [editingTask]);

  useEffect(() => {
    if (!editingTaskId || !editingTask || !editingTask.hasExternalUpdate) {
      return;
    }

    const marker = `${editingTask.id}:${editingTask.externalUpdatedAt ?? "unknown"}`;
    if (lastConflictMarkerRef.current === marker) {
      return;
    }

    const latestSnapshot =
      latestLocalSnapshotRef.current?.id === editingTask.id
        ? latestLocalSnapshotRef.current
        : null;
    const initialSnapshot =
      initialEditSnapshotRef.current?.id === editingTask.id
        ? initialEditSnapshotRef.current
        : null;
    const snapshot = latestSnapshot ?? initialSnapshot;

    if (!snapshot) {
      taskDispatch({
        type: "CLEAR_EXTERNAL_UPDATE",
        payload: { taskId: editingTaskId },
      });
      return;
    }

    const hasDifferences = CONFLICT_FIELDS.some(
      (field) =>
        getFieldRawValue(snapshot, field) !==
        getFieldRawValue(editingTask, field),
    );

    if (!hasDifferences) {
      taskDispatch({
        type: "CLEAR_EXTERNAL_UPDATE",
        payload: { taskId: editingTaskId },
      });
      return;
    }

    setConflictTask(editingTask);
    setLocalConflictTask(snapshot);
    setFormOverrideData(toTaskFormData(snapshot));

    lastConflictMarkerRef.current = marker;
    addToast(
      `Conflict detected: ${editingTask.title} was updated by another user while you were editing.`,
      "warning",
    );
  }, [addToast, editingTask, editingTaskId, taskDispatch]);

  const conflictComparison = useMemo(() => {
    if (!conflictTask || !localConflictTask) {
      return [] as Array<{
        field: ConflictField;
        label: string;
        mine: string;
        theirs: string;
      }>;
    }

    return CONFLICT_FIELDS.map((field) => {
      const mineRaw = getFieldRawValue(localConflictTask, field);
      const theirsRaw = getFieldRawValue(conflictTask, field);
      return {
        field,
        label: FIELD_LABELS[field],
        mine: formatConflictValue(field, mineRaw),
        theirs: formatConflictValue(field, theirsRaw),
      };
    }).filter((entry) => entry.mine !== entry.theirs);
  }, [conflictTask, localConflictTask]);

  const handleClose = useCallback(() => {
    setConflictTask(null);
    setLocalConflictTask(null);
    setFormOverrideData(null);
    setFormResetToken(0);
    activeEditTaskIdRef.current = null;
    initialEditSnapshotRef.current = null;
    latestLocalSnapshotRef.current = null;
    lastConflictMarkerRef.current = null;

    if (isEditMode) {
      uiDispatch({ type: "CLOSE_EDIT_MODAL" });
      return;
    }

    uiDispatch({ type: "CLOSE_CREATE_MODAL" });
  }, [isEditMode, uiDispatch]);

  const handleCreateSubmit = useCallback(
    (data: TaskFormData) => {
      addTask({ ...data, isPending: false });
      handleClose();
    },
    [addTask, handleClose],
  );

  const handleEditSubmit = useCallback(
    (data: TaskFormData) => {
      if (!editingTask) {
        return;
      }

      void saveTaskEdits(editingTask.id, data);
      handleClose();
    },
    [editingTask, handleClose, saveTaskEdits],
  );

  const handleKeepMine = useCallback(() => {
    if (!editingTaskId) {
      return;
    }

    const fallbackSnapshot =
      initialEditSnapshotRef.current?.id === editingTaskId
        ? initialEditSnapshotRef.current
        : null;
    const mineTask = localConflictTask ?? fallbackSnapshot;

    if (mineTask) {
      const resolvedTask: Task = {
        ...mineTask,
        hasExternalUpdate: false,
        externalUpdatedAt: undefined,
      };

      taskDispatch({
        type: "UPDATE_TASK",
        payload: resolvedTask,
        historyLabel: `Resolved conflict: kept mine for ${resolvedTask.title}`,
      });
      setFormOverrideData(toTaskFormData(resolvedTask));
      setFormResetToken((current) => current + 1);
      latestLocalSnapshotRef.current = resolvedTask;
    } else {
      taskDispatch({
        type: "CLEAR_EXTERNAL_UPDATE",
        payload: { taskId: editingTaskId },
      });
    }

    setConflictTask(null);
    setLocalConflictTask(null);
    addToast("Continuing with your draft changes.", "info");
  }, [addToast, editingTaskId, localConflictTask, taskDispatch]);

  const handleTakeTheirs = useCallback(() => {
    if (!conflictTask) {
      return;
    }

    const resolvedTask: Task = {
      ...conflictTask,
      hasExternalUpdate: false,
      externalUpdatedAt: undefined,
    };

    taskDispatch({
      type: "UPDATE_TASK",
      payload: resolvedTask,
      historyLabel: `Resolved conflict: took theirs for ${resolvedTask.title}`,
    });
    setConflictTask(null);
    setLocalConflictTask(null);
    setFormOverrideData(null);
    setFormResetToken((current) => current + 1);
    latestLocalSnapshotRef.current = resolvedTask;
    addToast("Applied external changes to the editor.", "success");
  }, [addToast, conflictTask, taskDispatch]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditMode ? "Edit Task" : "Create New Task"}
      maxWidth="max-w-2xl"
    >
      {isEditMode && conflictTask ? (
        <div className="space-y-4">
          <p className="text-sm text-slate-700 dark:text-slate-300">
            This task received an external update while you were editing.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Compare both versions before choosing how to resolve this conflict.
          </p>

          <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
            <div className="grid grid-cols-3 bg-slate-100 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <span>Field</span>
              <span>Your version</span>
              <span>Their version</span>
            </div>
            {conflictComparison.length > 0
              ? conflictComparison.map((row) => (
                  <div
                    key={row.field}
                    className="grid grid-cols-3 border-t border-slate-200 px-3 py-2 text-sm dark:border-slate-700"
                  >
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {row.label}
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">
                      {row.mine}
                    </span>
                    <span className="text-slate-900 dark:text-slate-100">
                      {row.theirs}
                    </span>
                  </div>
                ))
              : null}
          </div>

          <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-100">
            Keep Mine preserves your local version. Take Theirs applies the
            external update.
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">
            <Button type="button" variant="secondary" onClick={handleKeepMine}>
              Keep Mine
            </Button>
            <Button type="button" variant="primary" onClick={handleTakeTheirs}>
              Take Theirs
            </Button>
          </div>
        </div>
      ) : (
        <TaskForm
          key={
            editingTaskId ? `edit-${editingTaskId}-${formResetToken}` : "create"
          }
          onSubmit={isEditMode ? handleEditSubmit : handleCreateSubmit}
          onCancel={handleClose}
          initialData={
            formOverrideData ??
            (editingTask
              ? {
                  title: editingTask.title,
                  description: editingTask.description,
                  assignee: editingTask.assignee,
                  priority: editingTask.priority,
                  status: editingTask.status,
                  tags: editingTask.tags,
                }
              : undefined)
          }
          submitLabel={isEditMode ? "Save Changes" : "Create Task"}
          ariaLabel={isEditMode ? "Edit task form" : "Create task form"}
        />
      )}
    </Modal>
  );
}
