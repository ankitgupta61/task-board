import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Task } from "../../types";
import { TaskCard } from "./TaskCard";

const useSortableMock = jest.fn();
const dispatchMock = jest.fn();

jest.mock("@dnd-kit/sortable", () => ({
  useSortable: (...args: unknown[]) => useSortableMock(...args),
}));

jest.mock("@dnd-kit/utilities", () => ({
  CSS: {
    Transform: {
      toString: () => "",
    },
  },
}));

jest.mock("../../context/UIContext", () => ({
  useUIContext: () => ({ dispatch: dispatchMock }),
}));

const baseTask: Task = {
  id: "1",
  title: "Implement auth",
  description: "Add JWT",
  status: "todo",
  priority: "high",
  assignee: "John Doe",
  tags: ["backend"],
  createdAt: "2024-11-20T10:00:00Z",
};

describe("TaskCard pending state", () => {
  beforeEach(() => {
    useSortableMock.mockReset();
    dispatchMock.mockReset();
    useSortableMock.mockReturnValue({
      attributes: {},
      listeners: {},
      setNodeRef: jest.fn(),
      transform: null,
      transition: undefined,
      isDragging: false,
    });
  });

  it("disables drag interaction when task is pending", () => {
    render(<TaskCard task={{ ...baseTask, isPending: true }} />);

    expect(useSortableMock).toHaveBeenCalledWith(
      expect.objectContaining({
        id: baseTask.id,
        disabled: true,
      }),
    );

    const dragButton = screen.getByRole("button", {
      name: /drag task: implement auth/i,
    });
    expect(dragButton).toBeDisabled();
  });

  it("shows loading indicator while pending", () => {
    render(<TaskCard task={{ ...baseTask, isPending: true }} />);

    expect(screen.getByLabelText(/update in progress/i)).toBeInTheDocument();
  });

  it("opens edit modal when edit button is clicked", async () => {
    const user = userEvent.setup();
    render(<TaskCard task={baseTask} />);

    await user.click(
      screen.getByRole("button", { name: /edit task: implement auth/i }),
    );

    expect(dispatchMock).toHaveBeenCalledWith({
      type: "OPEN_EDIT_MODAL",
      payload: { taskId: "1" },
    });
  });
});
