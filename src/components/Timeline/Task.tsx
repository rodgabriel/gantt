"use client";

import { useTimeline } from "@/contexts/TimelineContext/useTimeline";
import { Assignments, Members, Tasks } from "@/generated/prisma";
import api from "@/lib/api";
import { useGanttStore } from "@/store/useGanttStore";
import { useDndMonitor, useDroppable } from "@dnd-kit/core";
import moment from "moment";
import TimelineAssignment from "./Assignment";

const PADDING = 8;

interface TimelineTaskProps {
  task: Tasks & { assignments: Array<Assignments & { member: Members }> };
  refreshTasks: () => void;
}

const TimelineTask = ({ task, refreshTasks }: TimelineTaskProps) => {
  const { selectedMonth } = useTimeline();
  const { unitCellHeight, unitCellWidth, unitCellMarginBottom } =
    useGanttStore();

  const droppableId = `droppable-${task.id}`;

  const { setNodeRef } = useDroppable({
    id: droppableId,
  });

  useDndMonitor({
    onDragEnd(event) {
      if (event.over?.id === droppableId) {
        const memberId = event.active.id;
        const offsettedX = event.delta.x - 200;
        const startDate = Math.max(
          1,
          Math.floor(offsettedX / unitCellWidth) + 1
        );

        api
          .post("/tasks/assignments", {
            taskId: task.id,
            memberId,
            startDate,
            selectedMonth,
          })
          .then(() => refreshTasks());
      }
    },
  });

  const taskHeight =
    unitCellHeight * (task.assignments.length || 1) +
    unitCellMarginBottom * Math.max(task.assignments.length - 1, 0) +
    PADDING * 3;

  return (
    <div
      key={task.id}
      className="flex flex-row border-b"
      style={{ height: taskHeight, minHeight: taskHeight }}
      ref={setNodeRef}
    >
      <div
        id="taskbar"
        className="min-w-56 max-w-56 w-56 px-4 border-r text-base flex justify-start items-center"
      >
        {task.name}
      </div>
      <div
        id="assignments"
        className="w-full h-full relative"
        style={{
          backgroundImage: `repeating-linear-gradient(
                            to right,
                            #13131306 0px,
                            #1313130F 2px,
                            transparent 2px,
                            transparent ${unitCellWidth}px
                          )`,
        }}
      >
        {task.assignments
          .sort((a, b) =>
            moment(a.startDate).isBefore(moment(b.startDate)) ? -1 : 1
          )
          .map((assignment, index) => (
            <TimelineAssignment
              key={assignment.id}
              assignment={assignment}
              index={index}
            />
          ))}
      </div>
    </div>
  );
};

export default TimelineTask;
