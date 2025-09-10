"use client";

import { useTimeline } from "@/contexts/TimelineContext/useTimeline";
import { Assignments, Members, Tasks } from "@/generated/prisma";
import api from "@/lib/api";
import { useGanttStore } from "@/store/useGanttStore";
import { useDndMonitor, useDroppable, type DragEndEvent } from "@dnd-kit/core";
import moment from "moment";
import { useRef } from "react";
import TimelineAssignment from "./Assignment";

const PADDING = 4;

interface TimelineTaskProps {
  task: Tasks & { assignments: Array<Assignments & { member: Members }> };
  refreshTasks: () => void;
}

const TimelineTask = ({ task, refreshTasks }: TimelineTaskProps) => {
  const { selectedMonth, daysOfMonth } = useTimeline();
  const { unitCellHeight, unitCellWidth, unitCellMarginBottom } =
    useGanttStore();

  const droppableId = `droppable-${task.id}`;

  const assignmentsRef = useRef<HTMLDivElement | null>(null);

  const { setNodeRef } = useDroppable({
    id: droppableId,
  });

  useDndMonitor({
    onDragEnd(event: DragEndEvent) {
      if (event.active.data.current?.type !== "member") return;

      if (event.over?.id !== droppableId) return;

      const containerRect =
        assignmentsRef.current?.getBoundingClientRect() ?? null;

      const activeRect =
        event.active.rect.current.translated ??
        event.active.rect.current.initial;

      if (!containerRect || !activeRect) return;

      const localX = activeRect.left - containerRect.left;

      const rawIndex = Math.floor(localX / unitCellWidth);
      const clampedIndex = Math.max(
        0,
        Math.min(rawIndex, daysOfMonth.length - 1)
      );

      const startDateObj = daysOfMonth[clampedIndex];
      const startDayNumber = moment(startDateObj).date();

      api
        .post("/tasks/assignments", {
          taskId: task.id,
          memberId: event.active.id,
          startDate: startDayNumber,
          selectedMonth,
        })
        .then(() => refreshTasks());
    },
  });

  const taskHeight =
    unitCellHeight * (task.assignments.length || 1) +
    unitCellMarginBottom * Math.max(task.assignments.length - 1, 0) +
    PADDING * 3;

  const sortedAssignments = task.assignments.sort((a, b) => {
    const hasNameA = Boolean(a.member?.name);
    const hasNameB = Boolean(b.member?.name);

    if (!hasNameA && hasNameB) return 1;
    if (hasNameA && !hasNameB) return -1;

    const dateDiff = moment(a.startDate).diff(moment(b.startDate));
    if (dateDiff !== 0) return dateDiff;

    return 0;
  });

  return (
    <div
      key={task.id}
      className="flex flex-row border-b"
      style={{ height: taskHeight, minHeight: taskHeight }}
    >
      <div
        id="taskbar"
        className="min-w-80 max-w-80 w-80 px-4 text-xs flex justify-start items-center"
      >
        {task.name}
      </div>

      <div
        id="assignments"
        className="w-full h-full relative border-r"
        ref={(el) => {
          setNodeRef(el);
          assignmentsRef.current = el;
        }}
        style={{
          backgroundImage: `repeating-linear-gradient(
            to right,
            #13131309 0px,
            #1313130F 2px,
            transparent 2px,
            transparent ${unitCellWidth}px
          )`,
        }}
      >
        {sortedAssignments.map((assignment, index) => (
          <TimelineAssignment
            key={assignment.id}
            assignment={assignment}
            index={index}
            unitCellWidth={unitCellWidth}
            refreshTasks={refreshTasks}
          />
        ))}
      </div>
    </div>
  );
};

export default TimelineTask;
