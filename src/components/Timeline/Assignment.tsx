"use client";
import { ITaskAssignmentPutRequest } from "@/app/api/tasks/assignments/types";
import { Assignments, Members } from "@/generated/prisma";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import { useGanttStore } from "@/store/useGanttStore";
import { darken } from "@/utils/colors";
import moment from "moment";
import { useRef, useState } from "react";

interface TimelineAssignmentProps {
  assignment: Assignments & { member: Members };
  index: number;
}

const PADDING = 8;

const TimelineAssignment = ({ assignment, index }: TimelineAssignmentProps) => {
  const { unitCellHeight, unitCellWidth, selectedMonth } = useGanttStore();

  const assignmentDuration =
    moment
      .utc(assignment.endDate)
      .endOf("day")
      .diff(moment.utc(assignment.startDate).startOf("day"), "days") + 1;

  const initialWidth = assignmentDuration * unitCellWidth;

  const differenceFromStartOfMonth = moment
    .utc(assignment.startDate)
    .startOf("day")
    .diff(
      moment(selectedMonth, "MM/YY").utc().startOf("month").startOf("day"),
      "days"
    );

  const initialLeft = differenceFromStartOfMonth * unitCellWidth;

  const [width, setWidth] = useState(initialWidth);
  const [leftOffset, setLeftOffset] = useState(initialLeft);

  const widthRef = useRef(width);
  const leftRef = useRef(leftOffset);

  const ref = useRef<HTMLDivElement>(null);

  const pxToDates = (leftPx: number, widthPx: number) => {
    const timelineStartDate = moment(selectedMonth, "MM/YY")
      .utc()
      .startOf("month")
      .startOf("day");

    const startDate = moment(timelineStartDate)
      .add(Math.round(leftPx / unitCellWidth), "days")
      .utc()
      .toISOString();

    const endDate = moment(startDate)
      .add(Math.round(widthPx / unitCellWidth) - 1, "days")
      .utc()
      .toISOString();

    return { startDate, endDate };
  };

  const onResizeEnd = async (
    id: string,
    startDate: string,
    endDate: string
  ) => {
    const request: ITaskAssignmentPutRequest = {
      assignmentId: id,
      startDate,
      endDate,
    };
    await api.put("/tasks/assignments", request);
  };

  const startResize = (direction: "left" | "right", e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startWidth = widthRef.current;
    const startLeft = leftRef.current;

    const handleMove = (moveEvent: PointerEvent) => {
      const rawDelta = moveEvent.clientX - startX;

      const delta = Math.round(rawDelta / unitCellWidth) * unitCellWidth;

      if (direction === "right") {
        const newWidth = Math.max(unitCellWidth, startWidth + delta);
        setWidth(newWidth);
        widthRef.current = newWidth;
      } else if (direction === "left") {
        const newWidth = Math.max(unitCellWidth, startWidth - delta);
        const newLeft = startLeft + delta;
        if (newWidth >= unitCellWidth) {
          setWidth(newWidth);
          setLeftOffset(newLeft);
          widthRef.current = newWidth;
          leftRef.current = newLeft;
        }
      }
    };

    const handleUp = () => {
      document.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerup", handleUp);

      const { startDate, endDate } = pxToDates(
        leftRef.current,
        widthRef.current
      );
      onResizeEnd(assignment.id, startDate, endDate);
    };

    document.addEventListener("pointermove", handleMove);
    document.addEventListener("pointerup", handleUp);
  };

  const initials = assignment.member.name
    .split(" ")
    .filter((word) => word.length > 0)
    .map((word) => word[0].toUpperCase())
    .join("")
    .slice(0, 2);

  return (
    <div
      key={assignment.id}
      ref={ref}
      className={cn(
        assignment.member.color === null && "bg-gray-500",
        "absolute rounded-xl py-2 px-4 flex flex-col items-start cursor-pointer group"
      )}
      style={{
        backgroundColor: assignment.member.color
          ? `${assignment.member.color}CC`
          : "",
        color: assignment.member.color
          ? darken(assignment.member.color)
          : "#000",
        height: unitCellHeight,
        width: width,
        minWidth: unitCellWidth,
        left: `${leftOffset}px`,
        top: index * unitCellHeight + PADDING + PADDING * index,
      }}
    >
      <div
        className="absolute left-0 top-0 bottom-0 w-3 cursor-ew-resize group-hover:bg-gray-700/60 rounded-l-xl transition-all"
        onPointerDown={(e) => startResize("left", e)}
      />
      <div
        className="absolute right-0 top-0 bottom-0 w-3 cursor-ew-resize group-hover:bg-gray-700/60 rounded-r-xl transition-all"
        onPointerDown={(e) => startResize("right", e)}
      />

      {width >= unitCellWidth * 2 && (
        <small
          className={cn(
            width > unitCellWidth * 2 ? "text-xs" : "text-[0.65rem]",
            "font-normal leading-none text-gray-800"
          )}
        >
          {moment.utc(pxToDates(leftOffset, width).startDate).format("DD/MM")} —{" "}
          {moment.utc(pxToDates(leftOffset, width).endDate).format("DD/MM")}
        </small>
      )}
      <div>
        {width < unitCellWidth * 3 ? (
          <p className="leading-normal text-lg font-bold">{initials}</p>
        ) : (
          <p className="leading-normal text-lg font-bold">
            {assignment.member.name}
          </p>
        )}
      </div>
    </div>
  );
};

export default TimelineAssignment;
