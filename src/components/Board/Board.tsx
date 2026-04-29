// ---------------------------------------------------------------------------
// Board — the main 3-column Kanban layout
//
// Wraps everything in DndContext (from @dnd-kit/core) and distributes tasks
// into their respective Column components. All DnD logic lives in useDragDrop.
//
// Performance:
//   - tasksByStatus is derived in useTasks via useMemo — no recalculation here
//   - Column is React.memo'd — only re-renders when its tasks array changes
//   - DragOverlay renders a lightweight copy of the dragged card outside the
//     DOM flow, avoiding layout thrash during drag
// ---------------------------------------------------------------------------

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useMemo } from "react";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Column } from "./Column";
import { TaskCard } from "./TaskCard";
import { useDragDrop } from "../../hooks/useDragDrop";
import { useTasks } from "../../hooks/useTasks";
import { useTaskContext } from "../../context/TaskContext";
import { STATUSES } from "../../utils/taskUtils";

export function Board() {
  const { tasksByStatus } = useTasks();
  const { tasks: allTasks } = useTaskContext();

  const totalCountByStatus = useMemo(
    () => ({
      todo: allTasks.filter((task) => task.status === "todo").length,
      "in-progress": allTasks.filter((task) => task.status === "in-progress")
        .length,
      done: allTasks.filter((task) => task.status === "done").length,
    }),
    [allTasks],
  );

  const {
    activeTask,
    dropTargetStatus,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDragCancel,
  } = useDragDrop();

  // Configure sensors:
  // PointerSensor — mouse/touch. Activation distance of 8px prevents accidental drags on click.
  // KeyboardSensor — keyboard accessibility for drag operations.
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={(args) => {
        // Prefer the pointer position so empty columns can be targeted reliably.
        const pointerCollisions = pointerWithin(args);
        if (pointerCollisions.length > 0) {
          return pointerCollisions;
        }

        // Fallback keeps keyboard and edge-case interactions working.
        return rectIntersection(args);
      }}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="h-full min-h-0 overflow-x-auto overflow-y-hidden pb-1 lg:overflow-visible">
        <div
          className="flex h-full min-h-0 w-max min-w-full snap-x snap-mandatory flex-nowrap gap-4 lg:grid lg:w-full lg:min-w-0 lg:grid-cols-3 lg:snap-none"
          role="region"
          aria-label="Kanban board"
        >
          {STATUSES.map((status) => (
            <Column
              key={status}
              status={status}
              tasks={tasksByStatus[status]}
              isDropTarget={dropTargetStatus === status}
              // Pass total (unfiltered) count so the column shows "3 / 10" when filtered
              totalCount={totalCountByStatus[status]}
            />
          ))}
        </div>
      </div>

      {/* DragOverlay — rendered at the root, outside the column DOM tree.
          This prevents layout shifts and allows the overlay card to float
          over column borders during cross-column drags. */}
      <DragOverlay
        dropAnimation={{
          duration: 150,
          easing: "cubic-bezier(0.18,0.67,0.6,1.22)",
        }}
      >
        {activeTask ? <TaskCard task={activeTask} isDragOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
