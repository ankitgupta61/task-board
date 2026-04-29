import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskForm } from "./TaskForm";
import type { Task } from "../../types";

type TaskFormData = Omit<
  Task,
  "id" | "createdAt" | "isPending" | "hasExternalUpdate" | "externalUpdatedAt"
>;

describe("TaskForm", () => {
  it("shows required field errors and blocks submit", async () => {
    const user = userEvent.setup();
    const handleSubmit = jest.fn();

    render(<TaskForm onSubmit={handleSubmit} onCancel={jest.fn()} />);

    await user.click(screen.getByRole("button", { name: /create task/i }));

    expect(screen.getByText("Title is required")).toBeInTheDocument();
    expect(screen.getByText("Description is required")).toBeInTheDocument();
    expect(screen.getByText("Assignee is required")).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it("submits normalized form values and deduplicated tags", async () => {
    const user = userEvent.setup();
    const handleSubmit = jest.fn();

    render(<TaskForm onSubmit={handleSubmit} onCancel={jest.fn()} />);

    await user.type(
      screen.getByLabelText(/title/i),
      "  Build analytics dashboard  ",
    );
    await user.type(
      screen.getByLabelText(/description/i),
      "  Add summary KPIs and trend charts.  ",
    );

    await user.selectOptions(screen.getByLabelText(/assignee/i), "John Doe");
    await user.selectOptions(screen.getByLabelText(/priority/i), "high");
    await user.selectOptions(screen.getByLabelText(/status/i), "done");

    const tagsInput = screen.getByLabelText(/tags/i);
    await user.type(tagsInput, "Frontend{enter}");
    await user.type(tagsInput, "frontend{enter}");
    await user.type(tagsInput, "Bug,");

    await user.click(screen.getByRole("button", { name: /create task/i }));

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    expect(handleSubmit).toHaveBeenCalledWith({
      title: "Build analytics dashboard",
      description: "Add summary KPIs and trend charts.",
      assignee: "John Doe",
      priority: "high",
      status: "done",
      tags: ["frontend", "bug"],
    });
  });

  it("renders edit mode with prefilled values and save label", async () => {
    const user = userEvent.setup();
    const handleSubmit = jest.fn();

    const initialData: TaskFormData = {
      title: "Implement auth",
      description: "Add JWT and refresh token flow",
      assignee: "John Doe",
      priority: "medium",
      status: "in-progress",
      tags: ["backend", "security"],
    };

    render(
      <TaskForm
        onSubmit={handleSubmit}
        onCancel={jest.fn()}
        initialData={initialData}
        submitLabel="Save Changes"
        ariaLabel="Edit task form"
      />,
    );

    expect(
      screen.getByRole("form", { name: /edit task form/i }),
    ).toBeInTheDocument();
    expect(screen.getByDisplayValue("Implement auth")).toBeInTheDocument();
    expect(
      screen.getByDisplayValue("Add JWT and refresh token flow"),
    ).toBeInTheDocument();
    expect(screen.getByDisplayValue("John Doe")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Medium")).toBeInTheDocument();
    expect(screen.getByDisplayValue("In Progress")).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/title/i));
    await user.type(screen.getByLabelText(/title/i), "Implement auth v2");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(handleSubmit).toHaveBeenCalledWith({
      ...initialData,
      title: "Implement auth v2",
    });
  });
});

