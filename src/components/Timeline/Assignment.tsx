"use client";

import { Assignments, Members } from "@/generated/prisma";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import { useGanttStore } from "@/store/useGanttStore";
import { darken } from "@/utils/colors";
import {
  getBusinessDayIndex,
  getBusinessDaysBetween,
  getDateFromBusinessIndex,
} from "@/utils/timeline";
import { useDndMonitor, useDraggable } from "@dnd-kit/core";
import moment from "moment";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";

interface TimelineAssignmentProps {
  assignment: Assignments & { member: Members };
  index: number;
  unitCellWidth: number;
  refreshTasks: () => void;
}

const PADDING = 4;

const TimelineAssignment = memo(
  ({
    assignment,
    index,
    unitCellWidth,
    refreshTasks,
  }: TimelineAssignmentProps) => {
    const {
      unitCellHeight,
      selectedMonth,
      selectedAssignmentId,
      setSelectedAssignmentId,
    } = useGanttStore();

    const isSelected = selectedAssignmentId === assignment.id;

    const assignmentDuration = getBusinessDaysBetween(
      moment.utc(assignment.startDate).startOf("day"),
      moment.utc(assignment.endDate).endOf("day")
    );

    const initialWidth = useMemo(
      () => assignmentDuration * unitCellWidth,
      [assignmentDuration, unitCellWidth]
    );

    const differenceFromStartOfMonth = getBusinessDayIndex(
      moment.utc(assignment.startDate).startOf("day"),
      moment(selectedMonth, "MM/YY").utc().startOf("month")
    );

    const initialLeft = useMemo(
      () => differenceFromStartOfMonth * unitCellWidth,
      [differenceFromStartOfMonth, unitCellWidth]
    );

    const [width, setWidth] = useState(initialWidth);
    const [leftOffset, setLeftOffset] = useState(initialLeft);

    const widthRef = useRef(width);
    const leftRef = useRef(leftOffset);

    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
      setWidth(initialWidth);
      widthRef.current = initialWidth;
    }, [initialWidth]);

    const pxToDates = useCallback(
      (leftPx: number, widthPx: number) => {
        const monthStartMoment = moment(selectedMonth, "MM/YY")
          .utc()
          .startOf("month");

        const startBusinessIndex = Math.round(leftPx / unitCellWidth);
        const endBusinessIndex =
          startBusinessIndex + Math.round(widthPx / unitCellWidth) - 1;

        const startDate = getDateFromBusinessIndex(
          startBusinessIndex,
          monthStartMoment
        ).toISOString();
        const endDate = getDateFromBusinessIndex(
          endBusinessIndex,
          monthStartMoment
        ).toISOString();

        return { startDate, endDate };
      },
      [selectedMonth, unitCellWidth]
    );

    const onResizeEnd = async (
      id: string,
      startDate: string,
      endDate: string
    ) => {
      console.log({ startDate, endDate });
      await api.put("/tasks/assignments", {
        assignmentId: id,
        startDate,
        endDate,
      });
    };

    const onDelete = useCallback(
      async (id: string) => {
        await api
          .delete(`/tasks/assignments?id=${id}`)
          .then(() => refreshTasks());
      },
      [refreshTasks]
    );

    const startResize = useCallback(
      (direction: "left" | "right", e: React.PointerEvent) => {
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
      },
      [unitCellWidth, assignment, pxToDates]
    );

    useEffect(() => {
      if (!isSelected) return;

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Delete") {
          onDelete(assignment.id);
          setSelectedAssignmentId(null);
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
      };
    }, [isSelected, assignment.id, setSelectedAssignmentId, onDelete]);

    const initials = assignment.member.name
      .split(" ")
      .filter((word) => word.length > 0)
      .map((word) => word[0].toUpperCase())
      .join("")
      .slice(0, 2);

    const draggableId = `assignment-${assignment.id}`;

    const {
      attributes,
      listeners,
      setNodeRef: setDraggableNodeRef,
      transform,
    } = useDraggable({
      id: draggableId,
      data: { type: "assignment", assignmentId: assignment.id },
    });

    const transformX = transform?.x ?? 0;
    const snappedTransformX =
      Math.round(transformX / unitCellWidth) * unitCellWidth;

    const combinedRef = (el: HTMLDivElement | null) => {
      ref.current = el;
      setDraggableNodeRef(el);
    };

    useDndMonitor({
      onDragEnd: async (event) => {
        if (event.active.data.current?.type !== "assignment") return;
        if (event.active.id !== draggableId) return;

        const deltaX = event.delta?.x ?? 0;

        const snappedDeltaPx =
          Math.round(deltaX / unitCellWidth) * unitCellWidth;

        const newLeft = Math.max(
          0,
          Math.round(leftRef.current + snappedDeltaPx)
        );

        if (newLeft === leftRef.current) return;

        setLeftOffset(newLeft);
        leftRef.current = newLeft;

        const { startDate, endDate } = pxToDates(newLeft, widthRef.current);

        await onResizeEnd(assignment.id, startDate, endDate);
        refreshTasks();
      },
    });

    return (
      <div
        key={assignment.id}
        ref={combinedRef}
        {...listeners}
        {...attributes}
        onClick={() => {
          console.log(assignment.id);
          setSelectedAssignmentId(assignment.id);
        }}
        className={cn(
          assignment.member.color === null && "bg-gray-500",
          "absolute rounded-xl py-2 px-4 flex flex-row justify-between items-center gap-2 cursor-pointer group",
          isSelected && "ring-2 ring-blue-500"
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
          transform: `translateX(${snappedTransformX}px)`,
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
        <div>
          {width <= unitCellWidth * 3 ? (
            <p className="leading-normal text-sm font-bold">{initials}</p>
          ) : (
            <p className="leading-normal text-sm font-bold">
              {assignment.member.name}
            </p>
          )}
        </div>
        {width >= unitCellWidth * 5 && (
          <div className="self-end">
            <p
              className={cn(
                "text-[0.65rem]",
                "font-normal leading-none text-gray-800"
              )}
            >
              {moment
                .utc(pxToDates(leftOffset, width).startDate)
                .format("DD/MM")}{" "}
              —{" "}
              {moment.utc(pxToDates(leftOffset, width).endDate).format("DD/MM")}
            </p>
          </div>
        )}
      </div>
    );
  }
);

TimelineAssignment.displayName = "TimelineAssignment";
export default TimelineAssignment;
