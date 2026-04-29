import { useEffect, useRef } from "react";
import { useTaskContext } from "../context/TaskContext";
import { useUIContext } from "../context/UIContext";
import { ASSIGNEES } from "../utils/mockData";
import {
  generateExternalTaskUpdate,
  getRandomDelayMs,
  pickRandomTask,
} from "../utils/realTimeUtils";

export function useRealTimeSimulation() {
  const { tasks, dispatch } = useTaskContext();
  const { addToast } = useUIContext();

  const tasksRef = useRef(tasks);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  useEffect(() => {
    const scheduleTick = () => {
      timeoutRef.current = window.setTimeout(() => {
        const eligibleTasks = tasksRef.current.filter(
          (task) => !task.isPending,
        );
        const selectedTask = pickRandomTask(eligibleTasks);

        if (selectedTask) {
          const updatedTask = generateExternalTaskUpdate(
            selectedTask,
            ASSIGNEES,
          );
          dispatch({ type: "EXTERNAL_UPDATE", payload: updatedTask });
          addToast(
            `External update: ${updatedTask.title} was changed by another user.`,
            "info",
          );
        }

        scheduleTick();
      }, getRandomDelayMs());
    };

    scheduleTick();

    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, [addToast, dispatch]);
}
