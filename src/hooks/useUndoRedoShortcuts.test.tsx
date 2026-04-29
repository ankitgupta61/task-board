import "@testing-library/jest-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskProvider } from "../context/TaskContext";
import { FilterProvider } from "../context/FilterContext";
import { UIProvider } from "../context/UIContext";
import { useTasks } from "./useTasks";
import { useUndoRedoShortcuts } from "./useUndoRedoShortcuts";

function TestHarness() {
  useUndoRedoShortcuts();
  const { tasks, addTask, canUndo, canRedo, undo, redo } = useTasks();

  return (
    <div>
      <p data-testid="task-count">{tasks.length}</p>
      <p data-testid="can-undo">{String(canUndo)}</p>
      <p data-testid="can-redo">{String(canRedo)}</p>
      <p data-testid="task-ids">{tasks.map((t) => t.id).join(",")}</p>
      <button
        onClick={() =>
          addTask({
            title: "Shortcut task",
            description: "Undo redo shortcut test",
            status: "todo",
            priority: "medium",
            assignee: "John Doe",
            tags: [],
            isPending: false,
          })
        }
      >
        add task
      </button>
      <button onClick={() => undo()}>undo button</button>
      <button onClick={() => redo()}>redo button</button>
      <input aria-label="typing input" />
    </div>
  );
}

const baseTasks = [
  {
    id: "seed-1",
    title: "Seed task",
    description: "Seed",
    status: "todo" as const,
    priority: "medium" as const,
    assignee: "John Doe",
    tags: [],
    createdAt: "2024-11-20T10:00:00Z",
  },
];

function renderHarness() {
  return render(
    <UIProvider>
      <TaskProvider initialTasks={baseTasks}>
        <FilterProvider>
          <TestHarness />
        </FilterProvider>
      </TaskProvider>
    </UIProvider>,
  );
}

describe("useUndoRedoShortcuts", () => {
  it("supports direct undo/redo buttons", async () => {
    const user = userEvent.setup({ delay: null });
    renderHarness();

    expect(screen.getByTestId("task-count")).toHaveTextContent("1");

    await user.click(screen.getByRole("button", { name: /add task/i }));
    expect(screen.getByTestId("task-count")).toHaveTextContent("2");

    await user.click(screen.getByRole("button", { name: /undo button/i }));
    expect(screen.getByTestId("task-count")).toHaveTextContent("1");
    expect(screen.getByTestId("can-redo")).toHaveTextContent("true");

    await user.click(screen.getByRole("button", { name: /redo button/i }));

    // Wait for the redo operation to complete
    await waitFor(
      () => {
        expect(screen.getByTestId("task-count")).toHaveTextContent("2");
      },
      { timeout: 3000 },
    );
  });

  it("supports Ctrl+Z and Ctrl+Shift+Z", async () => {
    const user = userEvent.setup({ delay: null });
    renderHarness();

    expect(screen.getByTestId("task-count")).toHaveTextContent("1");

    await user.click(screen.getByRole("button", { name: /add task/i }));
    expect(screen.getByTestId("task-count")).toHaveTextContent("2");

    await user.keyboard("{Control>}z{/Control}");
    expect(screen.getByTestId("task-count")).toHaveTextContent("1");
    expect(screen.getByTestId("can-redo")).toHaveTextContent("true");

    await user.keyboard("{Control>}{Shift>}z{/Shift}{/Control}");

    // Wait for the redo operation to complete (includes pending state clearing)
    await waitFor(
      () => {
        expect(screen.getByTestId("task-count")).toHaveTextContent("2");
      },
      { timeout: 3000 },
    );
  });

  it("does not trigger while typing in form fields", async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByRole("button", { name: /add task/i }));
    expect(screen.getByTestId("task-count")).toHaveTextContent("2");

    await user.click(screen.getByLabelText(/typing input/i));
    await user.keyboard("{Control>}z{/Control}");

    expect(screen.getByTestId("task-count")).toHaveTextContent("2");
    expect(screen.getByTestId("can-undo")).toHaveTextContent("true");
  });
});
