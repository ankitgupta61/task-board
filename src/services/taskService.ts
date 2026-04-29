// ---------------------------------------------------------------------------
// taskService — mock API layer
//
// Part 1: All operations resolve immediately (no delay, no failure).
// Part 2: Uncomment the delay + random failure logic below to simulate:
//   - 2-second API response time
//   - 10% random failure rate (triggers optimistic rollback in callers)
//
// Keeping this layer separate means Part 2 changes are confined to this file
// and the call sites (which already handle the Promise interface).
// ---------------------------------------------------------------------------

import type { Task, TaskStatus } from "../types";

// ── Simulated delay / failure helpers (activated in Part 2) ────────────────

const API_DELAY_MS = 2000;
const FAILURE_RATE = 0.1;

function simulateApiCall<T>(result: T): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < FAILURE_RATE) {
        reject(new Error("API call failed - please try again"));
      } else {
        resolve(result);
      }
    }, API_DELAY_MS);
  });
}

function simulateDelayedResolve<T>(result: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(result), API_DELAY_MS);
  });
}

/** Immediate resolve — replaced with simulateApiCall in Part 2 */
function immediateResolve<T>(result: T): Promise<T> {
  return Promise.resolve(result);
}

// ── Service functions ────────────────────────────────────────────────────────

/** Fetch all tasks (Part 2: will hit a real/mock endpoint) */
export async function fetchTasks(): Promise<Task[]> {
  return immediateResolve([]);
}

/** Create a new task */
export async function createTask(
  task: Omit<Task, "id" | "createdAt">,
): Promise<Task> {
  const newTask: Task = {
    ...task,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  return immediateResolve(newTask);
}

/** Update an existing task's fields */
export async function updateTask(task: Task): Promise<Task> {
  return simulateDelayedResolve(task);
}

/** Move a task to a different status column */
export async function moveTask(
  taskId: string,
  newStatus: TaskStatus,
): Promise<{ taskId: string; newStatus: TaskStatus }> {
  return simulateApiCall({ taskId, newStatus });
}

/** Delete a task by id */
export async function deleteTask(taskId: string): Promise<{ taskId: string }> {
  return immediateResolve({ taskId });
}
