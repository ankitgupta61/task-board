import "@testing-library/jest-dom";
import { act, render, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import type { Task, TaskStatus, Toast } from "../types";
import { UIProvider, useUIContext } from "../context/UIContext";
import { TaskProvider } from "../context/TaskContext";
import { FilterProvider } from "../context/FilterContext";
import { useTasks } from "./useTasks";
import {
  moveTask as moveTaskRequest,
  updateTask as updateTaskRequest,
} from "../services/taskService";

jest.mock("../services/taskService", () => ({
  moveTask: jest.fn(),
  updateTask: jest.fn(),
}));

const mockedMoveTask = moveTaskRequest as jest.MockedFunction<
  typeof moveTaskRequest
>;
const mockedUpdateTask = updateTaskRequest as jest.MockedFunction<
  typeof updateTaskRequest
>;

let latestTasksApi: ReturnType<typeof useTasks> | null = null;
let latestToasts: Toast[] = [];
let pushToast: (() => void) | null = null;

function TasksProbe() {
  const tasksApi = useTasks();

  useEffect(() => {
    latestTasksApi = tasksApi;
  }, [tasksApi]);

  return null;
}

function ToastsProbe() {
  const { toasts, addToast } = useUIContext();

  useEffect(() => {
    latestToasts = toasts;
  }, [toasts]);

  useEffect(() => {
    pushToast = () => addToast("Profiler probe toast", "info");
  }, [addToast]);

  return null;
}

function renderHookTree() {
  return render(
    <UIProvider>
      <TaskProvider>
        <FilterProvider>
          <TasksProbe />
          <ToastsProbe />
        </FilterProvider>
      </TaskProvider>
    </UIProvider>,
  );
}

function getTask(taskId: string): Task | undefined {
  return latestTasksApi?.tasks.find((task) => task.id === taskId);
}

describe("useTasks optimistic moveTask", () => {
  beforeEach(() => {
    mockedMoveTask.mockReset();
    mockedUpdateTask.mockReset();
    latestTasksApi = null;
    latestToasts = [];
    pushToast = null;
  });

  it("keeps tasksByStatus reference stable on UI-only updates", async () => {
    renderHookTree();

    await waitFor(() => {
      expect(latestTasksApi).not.toBeNull();
      expect(pushToast).not.toBeNull();
    });

    const before = latestTasksApi?.tasksByStatus;

    act(() => {
      pushToast?.();
    });

    await waitFor(() => {
      expect(latestToasts.length).toBe(1);
    });

    expect(latestTasksApi?.tasksByStatus).toBe(before);
  });

  it("optimistically updates task status and clears pending on success", async () => {
    mockedMoveTask.mockResolvedValueOnce({ taskId: "1", newStatus: "done" });
    renderHookTree();

    await waitFor(() => {
      expect(latestTasksApi).not.toBeNull();
    });

    await act(async () => {
      await latestTasksApi?.moveTask("1", "done");
    });

    await waitFor(() => {
      expect(mockedMoveTask).toHaveBeenCalledWith("1", "done");
    });

    await waitFor(() => {
      const movedTask = getTask("1");
      expect(movedTask?.status).toBe("done");
      expect(movedTask?.isPending).toBe(false);
    });

    expect(latestToasts.some((toast) => toast.variant === "error")).toBe(false);
  });

  it("rolls back status and shows error toast on failure", async () => {
    mockedMoveTask.mockRejectedValueOnce(new Error("simulated failure"));
    renderHookTree();

    await waitFor(() => {
      expect(latestTasksApi).not.toBeNull();
    });

    const originalStatus = getTask("1")?.status as TaskStatus;

    await act(async () => {
      await latestTasksApi?.moveTask("1", "done");
    });

    await waitFor(() => {
      expect(mockedMoveTask).toHaveBeenCalledWith("1", "done");
    });

    await waitFor(() => {
      const rolledBackTask = getTask("1");
      expect(rolledBackTask?.status).toBe(originalStatus);
      expect(rolledBackTask?.isPending).toBe(false);
    });

    await waitFor(() => {
      expect(
        latestToasts.some(
          (toast) =>
            toast.variant === "error" &&
            toast.message === "Failed to move task. Changes were reverted.",
        ),
      ).toBe(true);
    });
  });

  it("marks task pending during request and ignores repeat moves while pending", async () => {
    const completeRequestRef: { current: null | (() => void) } = {
      current: null,
    };

    mockedMoveTask.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          completeRequestRef.current = () =>
            resolve({ taskId: "1", newStatus: "done" });
        }),
    );

    renderHookTree();

    await waitFor(() => {
      expect(latestTasksApi).not.toBeNull();
    });

    let firstMovePromise: Promise<void> | undefined;
    await act(async () => {
      firstMovePromise = latestTasksApi?.moveTask("1", "done");
    });

    await waitFor(() => {
      const movingTask = getTask("1");
      expect(movingTask?.status).toBe("done");
      expect(movingTask?.isPending).toBe(true);
    });

    await act(async () => {
      await latestTasksApi?.moveTask("1", "todo");
    });

    expect(mockedMoveTask).toHaveBeenCalledTimes(1);
    expect(getTask("1")?.status).toBe("done");

    if (!completeRequestRef.current) {
      throw new Error("Expected pending move request resolver to be set");
    }
    await act(async () => {
      completeRequestRef.current?.();
    });

    await act(async () => {
      await firstMovePromise;
    });

    await waitFor(() => {
      expect(getTask("1")?.isPending).toBe(false);
      expect(getTask("1")?.status).toBe("done");
    });
  });

  it("marks pending immediately and applies edits after async save succeeds", async () => {
    const completeRequestRef: { current: null | (() => void) } = {
      current: null,
    };

    mockedUpdateTask.mockImplementationOnce(
      (task) =>
        new Promise((resolve) => {
          completeRequestRef.current = () => resolve(task);
        }),
    );

    renderHookTree();

    await waitFor(() => {
      expect(latestTasksApi).not.toBeNull();
    });

    const originalTask = {
      title: getTask("1")?.title,
      description: getTask("1")?.description,
    };

    let savePromise: Promise<void> | undefined;
    await act(async () => {
      savePromise = latestTasksApi?.saveTaskEdits("1", {
        title: "Edited title",
        description: "Edited description",
        assignee: "John Doe",
        priority: "high",
        status: "done",
        tags: ["edited"],
      });
    });

    await waitFor(() => {
      const pendingTask = getTask("1");
      expect(pendingTask?.isPending).toBe(true);
      expect(pendingTask?.title).toBe(originalTask.title);
      expect(pendingTask?.description).toBe(originalTask.description);
    });

    if (!completeRequestRef.current) {
      throw new Error("Expected pending update request resolver to be set");
    }

    await act(async () => {
      completeRequestRef.current?.();
    });

    await act(async () => {
      await savePromise;
    });

    await waitFor(() => {
      const updatedTask = getTask("1");
      expect(updatedTask?.isPending).toBe(false);
      expect(updatedTask?.title).toBe("Edited title");
      expect(updatedTask?.description).toBe("Edited description");
      expect(updatedTask?.status).toBe("done");
    });
  });

  it("clears pending and shows error toast when async save fails", async () => {
    mockedUpdateTask.mockRejectedValueOnce(new Error("simulated save failure"));
    renderHookTree();

    await waitFor(() => {
      expect(latestTasksApi).not.toBeNull();
    });

    const originalTitle = getTask("1")?.title;

    await act(async () => {
      await latestTasksApi?.saveTaskEdits("1", {
        title: "Edited title",
        description: "Edited description",
        assignee: "John Doe",
        priority: "high",
        status: "done",
        tags: ["edited"],
      });
    });

    await waitFor(() => {
      const sameTask = getTask("1");
      expect(sameTask?.isPending).toBe(false);
      expect(sameTask?.title).toBe(originalTitle);
    });

    await waitFor(() => {
      expect(
        latestToasts.some(
          (toast) =>
            toast.variant === "error" &&
            toast.message === "Failed to save task changes. Please try again.",
        ),
      ).toBe(true);
    });
  });

  it("shows pending loader while undoing a status move", async () => {
    const completeUndoRef: { current: null | (() => void) } = {
      current: null,
    };

    mockedMoveTask
      .mockResolvedValueOnce({ taskId: "1", newStatus: "done" })
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            completeUndoRef.current = () =>
              resolve({ taskId: "1", newStatus: "todo" });
          }),
      );

    renderHookTree();

    await waitFor(() => {
      expect(latestTasksApi).not.toBeNull();
    });

    await act(async () => {
      await latestTasksApi?.moveTask("1", "done");
    });

    await waitFor(() => {
      expect(getTask("1")?.status).toBe("done");
      expect(getTask("1")?.isPending).toBe(false);
      expect(latestTasksApi?.canUndo).toBe(true);
    });

    await act(async () => {
      latestTasksApi?.undo();
    });

    await waitFor(() => {
      expect(getTask("1")?.status).toBe("todo");
      expect(getTask("1")?.isPending).toBe(true);
      expect(
        latestTasksApi?.tasks
          .filter((task) => task.isPending)
          .map((task) => task.id),
      ).toEqual(["1"]);
    });

    expect(mockedMoveTask).toHaveBeenLastCalledWith("1", "todo");

    if (!completeUndoRef.current) {
      throw new Error("Expected undo request resolver to be set");
    }

    await act(async () => {
      completeUndoRef.current?.();
    });

    await waitFor(() => {
      expect(getTask("1")?.isPending).toBe(false);
      expect(getTask("1")?.status).toBe("todo");
    });
  });

  it("marks only the edited task as pending during undo for field-only changes", async () => {
    renderHookTree();

    await waitFor(() => {
      expect(latestTasksApi).not.toBeNull();
    });

    const originalTask = getTask("1");
    if (!originalTask) {
      throw new Error("Expected task 1 to exist");
    }

    act(() => {
      latestTasksApi?.updateTask({
        ...originalTask,
        title: "Updated via test",
      });
    });

    act(() => {
      latestTasksApi?.undo();
    });

    await waitFor(() => {
      expect(getTask("1")?.title).toBe(originalTask.title);
      expect(getTask("1")?.isPending).toBe(true);
      expect(
        latestTasksApi?.tasks
          .filter((task) => task.isPending)
          .map((task) => task.id),
      ).toEqual(["1"]);
    });
  });
});
