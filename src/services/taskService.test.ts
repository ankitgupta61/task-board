import { moveTask, updateTask } from "./taskService";
import type { Task } from "../types";

describe("taskService.moveTask", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it("resolves after 2 seconds when random failure does not trigger", async () => {
    jest.spyOn(Math, "random").mockReturnValue(0.5);

    const promise = moveTask("1", "done");

    jest.advanceTimersByTime(1999);
    let settled = false;
    void promise.finally(() => {
      settled = true;
    });
    await Promise.resolve();
    expect(settled).toBe(false);

    jest.advanceTimersByTime(1);

    await expect(promise).resolves.toEqual({ taskId: "1", newStatus: "done" });
  });

  it("rejects after 2 seconds when random failure threshold is met", async () => {
    jest.spyOn(Math, "random").mockReturnValue(0.05);

    const promise = moveTask("1", "done");

    jest.advanceTimersByTime(2000);

    await expect(promise).rejects.toThrow("API call failed - please try again");
  });
});

describe("taskService.updateTask", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it("resolves after 2 seconds with the updated task payload", async () => {
    const task: Task = {
      id: "1",
      title: "Updated title",
      description: "Updated description",
      status: "done",
      priority: "high",
      assignee: "John Doe",
      tags: ["edited"],
      createdAt: "2024-11-20T10:00:00Z",
      isPending: false,
    };

    const promise = updateTask(task);

    jest.advanceTimersByTime(1999);
    let settled = false;
    void promise.finally(() => {
      settled = true;
    });
    await Promise.resolve();
    expect(settled).toBe(false);

    jest.advanceTimersByTime(1);

    await expect(promise).resolves.toEqual(task);
  });
});
