import type { Priority, Task, TaskStatus } from "../types";

const STATUS_VALUES: TaskStatus[] = ["todo", "in-progress", "done"];
const PRIORITY_VALUES: Priority[] = ["low", "medium", "high"];

const MIN_DELAY_MS = 10_000;
const MAX_DELAY_MS = 15_000;

export function getRandomDelayMs(
  min = MIN_DELAY_MS,
  max = MAX_DELAY_MS,
): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pickRandomTask(tasks: Task[]): Task | null {
  if (tasks.length === 0) {
    return null;
  }

  return tasks[Math.floor(Math.random() * tasks.length)] ?? null;
}

function getNextStatus(status: TaskStatus): TaskStatus {
  const candidates = STATUS_VALUES.filter((value) => value !== status);
  return candidates[Math.floor(Math.random() * candidates.length)] ?? status;
}

function getNextPriority(priority: Priority): Priority {
  const candidates = PRIORITY_VALUES.filter((value) => value !== priority);
  return candidates[Math.floor(Math.random() * candidates.length)] ?? priority;
}

function getNextAssignee(
  currentAssignee: string,
  assignees: readonly string[],
): string {
  const uniqueAssignees = [...new Set(assignees)];
  const candidates = uniqueAssignees.filter(
    (assignee) => assignee !== currentAssignee,
  );
  if (candidates.length === 0) {
    return currentAssignee;
  }

  return (
    candidates[Math.floor(Math.random() * candidates.length)] ?? currentAssignee
  );
}

export function generateExternalTaskUpdate(
  task: Task,
  assignees: readonly string[],
): Task {
  const mutationType = Math.floor(Math.random() * 3);

  const updatedTask: Task = {
    ...task,
    hasExternalUpdate: true,
    externalUpdatedAt: new Date().toISOString(),
  };

  if (mutationType === 0) {
    updatedTask.status = getNextStatus(task.status);
  } else if (mutationType === 1) {
    updatedTask.priority = getNextPriority(task.priority);
  } else {
    updatedTask.assignee = getNextAssignee(task.assignee, assignees);
  }

  return updatedTask;
}
