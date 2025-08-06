"use client";

import { Assignments, Members, Tasks } from "@/generated/prisma";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import { useGanttStore } from "@/store/useGanttStore";
import { darken } from "@/utils/colors";
import { useDndMonitor, useDroppable } from "@dnd-kit/core";
import moment from "moment";

const PADDING = 8;

interface TimelineTaskProps {
  task: Tasks & { assignments: Array<Assignments & { member: Members }> };
  refreshTasks: () => void;
}

const TimelineTask = ({ task, refreshTasks }: TimelineTaskProps) => {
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
          })
          .then(() => refreshTasks());
      }
    },
  });

  const taskHeight =
    unitCellHeight * (task.assignments.length || 1) +
    unitCellMarginBottom * Math.min(task.assignments.length - 1, 0) +
    PADDING * 3;

  return (
    <div
      key={task.id}
      className="flex flex-row border-b"
      style={{ height: taskHeight }}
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
          .map((as, index) => {
            const assignmentDuration =
              moment
                .utc(as.endDate)
                .endOf("day")
                .diff(moment.utc(as.startDate).startOf("day"), "days") + 1;

            const assignmentWidth = assignmentDuration * unitCellWidth;

            const differenceFromStartOfMonth = moment
              .utc(as.startDate)
              .startOf("day")
              .diff(moment.utc().startOf("month").startOf("day"), "days");

            const assignmentOffsetLeft =
              differenceFromStartOfMonth * unitCellWidth;

            const initials = as.member.name
              .split(" ")
              .filter((word) => word.length > 0)
              .map((word) => word[0].toUpperCase())
              .join("")
              .slice(0, 2);

            return (
              <div
                key={as.id}
                className={cn(
                  as.member.color === null && "bg-gray-500",
                  "absolute rounded-xl py-2 px-4 flex flex-col items-start cursor-pointer"
                )}
                style={{
                  backgroundColor: as.member.color
                    ? `${as.member.color}CC`
                    : "",
                  color: as.member.color ? darken(as.member.color) : "#000",
                  height: unitCellHeight,
                  width: assignmentWidth,
                  left: `${assignmentOffsetLeft}px`,
                  top: index * unitCellHeight + PADDING + PADDING * index,
                }}
              >
                {assignmentWidth >= unitCellWidth * 2 && (
                  <small
                    className={cn(
                      assignmentWidth > unitCellWidth * 2
                        ? "text-xs"
                        : "text-[0.65rem]",
                      "font-normal leading-none text-gray-800"
                    )}
                  >
                    {moment.utc(as.startDate).format("DD/MM")} —{" "}
                    {moment.utc(as.endDate).format("DD/MM")}
                  </small>
                )}
                <div>
                  {assignmentWidth < unitCellWidth * 3 ? (
                    <p className="leading-normal text-lg font-bold">
                      {initials}
                    </p>
                  ) : (
                    <p className="leading-normal text-lg font-bold">
                      {as.member.name}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default TimelineTask;
