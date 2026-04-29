import { ASSIGNEES, mockTasks } from "./mockData";
import {
  generateExternalTaskUpdate,
  getRandomDelayMs,
  pickRandomTask,
} from "./realTimeUtils";

describe("realTimeUtils", () => {
  it("returns randomized delays in the 10-15 second window", () => {
    for (let i = 0; i < 100; i += 1) {
      const delay = getRandomDelayMs();
      expect(delay).toBeGreaterThanOrEqual(10_000);
      expect(delay).toBeLessThanOrEqual(15_000);
    }
  });

  it("returns null for empty task collections", () => {
    expect(pickRandomTask([])).toBeNull();
  });

  it("creates an external update mutating only allowed fields", () => {
    const source = mockTasks[0];
    const updated = generateExternalTaskUpdate(source, ASSIGNEES);

    expect(updated.id).toBe(source.id);
    expect(updated.title).toBe(source.title);
    expect(updated.description).toBe(source.description);
    expect(updated.tags).toEqual(source.tags);
    expect(updated.createdAt).toBe(source.createdAt);
    expect(updated.hasExternalUpdate).toBe(true);
    expect(typeof updated.externalUpdatedAt).toBe("string");

    const changedFieldCount = [
      updated.status !== source.status,
      updated.priority !== source.priority,
      updated.assignee !== source.assignee,
    ].filter(Boolean).length;

    expect(changedFieldCount).toBe(1);
  });
});
