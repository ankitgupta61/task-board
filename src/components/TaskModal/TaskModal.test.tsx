import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskModal } from "./TaskModal";
import type { ReactNode } from "react";
import type { TaskFormData } from "./TaskForm";

interface ModalMockProps {
  isOpen: boolean;
  title: string;
  children: ReactNode;
}

interface TaskFormMockProps {
  onSubmit: (data: TaskFormData) => void;
  initialData?: TaskFormData;
}

const fallbackFormData: TaskFormData = {
  title: "fallback",
  description: "fallback",
  assignee: "John Doe",
  priority: "medium",
  status: "todo",
  tags: [],
};

const mockUseUIContext = jest.fn();
const mockUseTasks = jest.fn();
const mockUseTaskContext = jest.fn();
const mockTaskForm = jest.fn();

jest.mock("../../context/UIContext", () => ({
  useUIContext: () => mockUseUIContext(),
}));

jest.mock("../../hooks/useTasks", () => ({
  useTasks: () => mockUseTasks(),
}));

jest.mock("../../context/TaskContext", () => ({
  useTaskContext: () => mockUseTaskContext(),
}));

jest.mock("../UI/Modal", () => ({
  Modal: ({ isOpen, title, children }: ModalMockProps) =>
    isOpen ? (
      <section>
        <h1>{title}</h1>
        {children}
      </section>
    ) : null,
}));

jest.mock("./TaskForm", () => ({
  TaskForm: (props: TaskFormMockProps) => {
    mockTaskForm(props);
    return (
      <button
        onClick={() => props.onSubmit(props.initialData ?? fallbackFormData)}
      >
        submit
      </button>
    );
  },
}));

describe("TaskModal", () => {
  beforeEach(() => {
    mockUseUIContext.mockReset();
    mockUseTasks.mockReset();
    mockUseTaskContext.mockReset();
    mockTaskForm.mockReset();

    mockUseTaskContext.mockReturnValue({
      dispatch: jest.fn(),
    });
  });

  it("renders create mode and submits via addTask", async () => {
    const user = userEvent.setup();
    const dispatch = jest.fn();
    const addTask = jest.fn();

    mockUseUIContext.mockReturnValue({
      isCreateModalOpen: true,
      editingTaskId: null,
      dispatch,
      addToast: jest.fn(),
    });
    mockUseTasks.mockReturnValue({
      tasks: [],
      addTask,
      saveTaskEdits: jest.fn(),
    });

    render(<TaskModal />);

    expect(
      screen.getByRole("heading", { name: /create new task/i }),
    ).toBeInTheDocument();
    expect(mockTaskForm).toHaveBeenCalledWith(
      expect.objectContaining({
        submitLabel: "Create Task",
        ariaLabel: "Create task form",
      }),
    );

    await user.click(screen.getByRole("button", { name: /submit/i }));

    expect(addTask).toHaveBeenCalled();
    expect(dispatch).toHaveBeenCalledWith({ type: "CLOSE_CREATE_MODAL" });
  });

  it("renders edit mode and submits via saveTaskEdits", async () => {
    const user = userEvent.setup();
    const dispatch = jest.fn();
    const saveTaskEdits = jest.fn();

    mockUseUIContext.mockReturnValue({
      isCreateModalOpen: false,
      editingTaskId: "1",
      dispatch,
      addToast: jest.fn(),
    });
    mockUseTasks.mockReturnValue({
      addTask: jest.fn(),
      saveTaskEdits,
      tasks: [
        {
          id: "1",
          title: "Edit me",
          description: "desc",
          assignee: "John Doe",
          priority: "medium",
          status: "todo",
          tags: ["tag"],
          createdAt: "2024-11-20T10:00:00Z",
        },
      ],
    });

    render(<TaskModal />);

    expect(
      screen.getByRole("heading", { name: /edit task/i }),
    ).toBeInTheDocument();
    expect(mockTaskForm).toHaveBeenCalledWith(
      expect.objectContaining({
        submitLabel: "Save Changes",
        ariaLabel: "Edit task form",
      }),
    );

    await user.click(screen.getByRole("button", { name: /submit/i }));

    expect(saveTaskEdits).toHaveBeenCalledWith(
      "1",
      expect.objectContaining({
        title: "Edit me",
      }),
    );
    expect(dispatch).toHaveBeenCalledWith({ type: "CLOSE_EDIT_MODAL" });
  });

  it("shows conflict actions and resolves with keep mine", async () => {
    const user = userEvent.setup();
    const dispatch = jest.fn();
    const taskDispatch = jest.fn();
    const addToast = jest.fn();

    mockUseTaskContext.mockReturnValue({
      dispatch: taskDispatch,
    });
    mockUseUIContext.mockReturnValue({
      isCreateModalOpen: false,
      editingTaskId: "1",
      dispatch,
      addToast,
    });

    const stableTask = {
      id: "1",
      title: "Edit me",
      description: "desc",
      assignee: "John Doe",
      priority: "medium",
      status: "todo" as const,
      tags: ["tag"],
      createdAt: "2024-11-20T10:00:00Z",
    };

    mockUseTasks
      .mockReturnValueOnce({
        addTask: jest.fn(),
        saveTaskEdits: jest.fn(),
        tasks: [stableTask],
      })
      .mockReturnValue({
        addTask: jest.fn(),
        saveTaskEdits: jest.fn(),
        tasks: [
          {
            ...stableTask,
            status: "in-progress",
            hasExternalUpdate: true,
            externalUpdatedAt: "2026-04-29T12:00:00Z",
          },
        ],
      });

    const { rerender } = render(<TaskModal />);
    rerender(<TaskModal />);

    expect(
      screen.getByText(/received an external update while you were editing/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /keep mine/i }));

    expect(taskDispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "UPDATE_TASK",
        payload: expect.objectContaining({
          id: "1",
          hasExternalUpdate: false,
        }),
      }),
    );
  });

  it("does not show conflict modal when external payload has no real field differences", () => {
    const dispatch = jest.fn();
    const taskDispatch = jest.fn();

    mockUseTaskContext.mockReturnValue({
      dispatch: taskDispatch,
    });
    mockUseUIContext.mockReturnValue({
      isCreateModalOpen: false,
      editingTaskId: "1",
      dispatch,
      addToast: jest.fn(),
    });

    const sameTask = {
      id: "1",
      title: "Edit me",
      description: "desc",
      assignee: "John Doe",
      priority: "high",
      status: "todo" as const,
      tags: ["tag"],
      createdAt: "2024-11-20T10:00:00Z",
    };

    mockUseTasks
      .mockReturnValueOnce({
        addTask: jest.fn(),
        saveTaskEdits: jest.fn(),
        tasks: [sameTask],
      })
      .mockReturnValue({
        addTask: jest.fn(),
        saveTaskEdits: jest.fn(),
        tasks: [
          {
            ...sameTask,
            hasExternalUpdate: true,
            externalUpdatedAt: "2026-04-29T13:00:00Z",
          },
        ],
      });

    const { rerender } = render(<TaskModal />);
    rerender(<TaskModal />);

    expect(
      screen.queryByText(/received an external update while you were editing/i),
    ).not.toBeInTheDocument();

    expect(taskDispatch).toHaveBeenCalledWith({
      type: "CLEAR_EXTERNAL_UPDATE",
      payload: { taskId: "1" },
    });
  });
});
