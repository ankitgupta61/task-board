// ---------------------------------------------------------------------------
// TaskForm — controlled form for creating a new task
// Validates required fields inline before calling onSubmit.
// ---------------------------------------------------------------------------

import { useState } from "react";
import { clsx } from "clsx";
import { Button } from "../UI/Button";
import { ASSIGNEES } from "../../utils/mockData";
import { PRIORITY_LABELS } from "../../utils/taskUtils";
import type { Task, Priority, TaskStatus } from "../../types";

export type TaskFormData = Omit<
  Task,
  "id" | "createdAt" | "isPending" | "hasExternalUpdate" | "externalUpdatedAt"
>;

interface TaskFormProps {
  onSubmit: (data: TaskFormData) => void;
  onCancel: () => void;
  initialStatus?: TaskStatus;
  initialData?: TaskFormData;
  submitLabel?: string;
  ariaLabel?: string;
}

const inputClass = clsx(
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm",
  "placeholder:text-slate-400",
  "focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30",
  "dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:placeholder:text-slate-500",
  "dark:focus:border-blue-400 dark:focus:ring-blue-400/30",
);

const errorClass =
  "border-rose-400 focus:border-rose-500 focus:ring-rose-400/30";

interface FieldErrors {
  title?: string;
  description?: string;
  assignee?: string;
}

export function TaskForm({
  onSubmit,
  onCancel,
  initialStatus = "todo",
  initialData,
  submitLabel = "Create Task",
  ariaLabel = "Create task form",
}: TaskFormProps) {
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [assignee, setAssignee] = useState(initialData?.assignee ?? "");
  const [priority, setPriority] = useState<Priority>(
    initialData?.priority ?? "medium",
  );
  const [status, setStatus] = useState<TaskStatus>(
    initialData?.status ?? initialStatus,
  );
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(initialData?.tags ?? []);
  const [errors, setErrors] = useState<FieldErrors>({});

  function validate(): boolean {
    const newErrors: FieldErrors = {};
    if (!title.trim()) newErrors.title = "Title is required";
    if (!description.trim()) newErrors.description = "Description is required";
    if (!assignee) newErrors.assignee = "Assignee is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleAddTag(e: React.KeyboardEvent<HTMLInputElement>) {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().toLowerCase();
      if (!tags.includes(newTag)) {
        setTags((prev) => [...prev, newTag]);
      }
      setTagInput("");
    }
  }

  function removeTag(tag: string) {
    setTags((prev) => prev.filter((t) => t !== tag));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      assignee,
      priority,
      status,
      tags,
    });
  }

  const labelClass =
    "block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1";

  return (
    <form onSubmit={handleSubmit} noValidate aria-label={ariaLabel}>
      <div className="space-y-4">
        {/* Title */}
        <div>
          <label htmlFor="task-title" className={labelClass}>
            Title{" "}
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Implement login page"
            aria-required="true"
            aria-describedby={errors.title ? "title-error" : undefined}
            className={clsx(inputClass, errors.title && errorClass)}
          />
          {errors.title && (
            <p
              id="title-error"
              role="alert"
              className="mt-1 text-xs text-rose-500"
            >
              {errors.title}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label htmlFor="task-description" className={labelClass}>
            Description{" "}
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          </label>
          <textarea
            id="task-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What needs to be done?"
            rows={3}
            aria-required="true"
            aria-describedby={
              errors.description ? "description-error" : undefined
            }
            className={clsx(
              inputClass,
              "resize-none",
              errors.description && errorClass,
            )}
          />
          {errors.description && (
            <p
              id="description-error"
              role="alert"
              className="mt-1 text-xs text-rose-500"
            >
              {errors.description}
            </p>
          )}
        </div>

        {/* Assignee */}
        <div>
          <label htmlFor="task-assignee" className={labelClass}>
            Assignee{" "}
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          </label>
          <select
            id="task-assignee"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            aria-required="true"
            aria-describedby={errors.assignee ? "assignee-error" : undefined}
            className={clsx(inputClass, errors.assignee && errorClass)}
          >
            <option value="">Select an assignee…</option>
            {ASSIGNEES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          {errors.assignee && (
            <p
              id="assignee-error"
              role="alert"
              className="mt-1 text-xs text-rose-500"
            >
              {errors.assignee}
            </p>
          )}
        </div>

        {/* Priority + Status (2-col grid) */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="task-priority" className={labelClass}>
              Priority
            </label>
            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className={inputClass}
            >
              {(Object.entries(PRIORITY_LABELS) as [Priority, string][]).map(
                ([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ),
              )}
            </select>
          </div>
          <div>
            <label htmlFor="task-status" className={labelClass}>
              Status
            </label>
            <select
              id="task-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className={inputClass}
            >
              <option value="todo">Todo</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
        </div>

        {/* Tags */}
        <div>
          <label htmlFor="task-tags" className={labelClass}>
            Tags{" "}
            <span className="font-normal text-slate-400">
              (Type and press Enter to add)
            </span>
          </label>
          <input
            id="task-tags"
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleAddTag}
            placeholder="e.g. frontend, bug…"
            className={inputClass}
          />
          {tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    aria-label={`Remove tag ${tag}`}
                    className="rounded-full hover:bg-blue-200 dark:hover:bg-blue-800"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
