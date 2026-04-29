import { applyFilters, getUniqueAssignees } from "./filterUtils";
import type { FilterState } from "../types/filter.types";
import type { Task } from "../types/task.types";

const tasks: Task[] = [
  {
    id: "1",
    title: "Implement authentication",
    description: "Add JWT-based auth and secure sessions",
    status: "todo",
    priority: "high",
    assignee: "John Doe",
    tags: ["backend", "security"],
    createdAt: "2024-11-20T10:00:00Z",
  },
  {
    id: "2",
    title: "Design landing page",
    description: "Create homepage mockups",
    status: "in-progress",
    priority: "medium",
    assignee: "Jane Smith",
    tags: ["design", "frontend"],
    createdAt: "2024-11-21T10:00:00Z",
  },
  {
    id: "3",
    title: "Fix payment gateway bug",
    description: "Checkout fails on production",
    status: "done",
    priority: "high",
    assignee: "John Doe",
    tags: ["backend", "urgent"],
    createdAt: "2024-11-22T10:00:00Z",
  },
];

function makeFilters(overrides: Partial<FilterState>): FilterState {
  return {
    searchQuery: "",
    assignee: "",
    priority: "",
    status: "",
    ...overrides,
  };
}

describe("applyFilters", () => {
  it("returns original array reference when no filters are active", () => {
    const unfiltered = applyFilters(tasks, makeFilters({}));
    expect(unfiltered).toBe(tasks);
  });

  it("matches search in title/description/tags case-insensitively", () => {
    expect(applyFilters(tasks, makeFilters({ searchQuery: "AUTH" }))).toEqual([
      tasks[0],
    ]);

    expect(
      applyFilters(tasks, makeFilters({ searchQuery: "production" })),
    ).toEqual([tasks[2]]);

    expect(applyFilters(tasks, makeFilters({ searchQuery: "FRONT" }))).toEqual([
      tasks[1],
    ]);
  });

  it("applies assignee and priority together with AND semantics", () => {
    const filtered = applyFilters(
      tasks,
      makeFilters({ assignee: "John Doe", priority: "high" }),
    );

    expect(filtered).toEqual([tasks[0], tasks[2]]);
    expect(filtered.every((task) => task.assignee === "John Doe")).toBe(true);
    expect(filtered.every((task) => task.priority === "high")).toBe(true);
  });

  it("filters by status when status filter is active", () => {
    const filtered = applyFilters(tasks, makeFilters({ status: "done" }));

    expect(filtered).toEqual([tasks[2]]);
    expect(filtered.every((task) => task.status === "done")).toBe(true);
  });
});

describe("getUniqueAssignees", () => {
  it("returns unique assignees sorted alphabetically", () => {
    expect(getUniqueAssignees(tasks)).toEqual(["Jane Smith", "John Doe"]);
  });
});
