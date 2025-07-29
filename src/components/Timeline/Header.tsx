"use client";
import { Store, useGanttStore } from "@/store/useGanttStore";
import clsx from "clsx";
import {
  eachDayOfInterval,
  eachWeekOfInterval,
  endOfMonth,
  format,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import TimelineMembers from "./Members";
import TimelineSettings from "./Settings";

interface TimelineHeaderProps {
  initialDate?: Date;
}

const TimelineHeader: React.FC<TimelineHeaderProps> = ({
  initialDate = new Date(),
}) => {
  const { unitCellWidth } = useGanttStore<Store>((state) => state);

  const today: Date = startOfDay(new Date());

  const monthStart: Date = startOfMonth(initialDate);
  const monthEnd: Date = endOfMonth(initialDate);
  const daysOfMonth: Date[] = eachDayOfInterval({
    start: monthStart,
    end: monthEnd,
  });

  const weeks: Date[] = eachWeekOfInterval(
    {
      start: startOfWeek(monthStart, { weekStartsOn: 1 }),
      end: endOfMonth(monthEnd),
    },
    { weekStartsOn: 1 }
  );

  return (
    <div className="border-b border-gray-100">
      <div className="flex justify-end items-center p-4 gap-8">
        <TimelineMembers />
        <div className="flex-1 w-full" />
        <TimelineSettings />
      </div>

      <div className="z-10 overflow-x-auto sticky top-0 flex  flex-col flex-nowrap min-w-max">
        <div className="flex flex-row">
          {weeks.map((weekStart) => {
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);

            const clampedStart =
              weekStart < monthStart ? monthStart : weekStart;
            const clampedEnd = weekEnd > monthEnd ? monthEnd : weekEnd;

            const daysInThisWeek = eachDayOfInterval({
              start: clampedStart,
              end: clampedEnd,
            });

            return (
              <div
                key={`week-${weekStart.toISOString()}`}
                className="border-l border-gray-300 text-center bg-gray-100 text-xs text-gray-700"
                style={{
                  width: `${unitCellWidth * daysInThisWeek.length}px`,
                  minWidth: `${unitCellWidth * daysInThisWeek.length}px`,
                }}
              >
                <div className="py-1">
                  {format(clampedStart, "d MMM", { locale: ptBR })} -{" "}
                  {format(clampedEnd, "d MMM", { locale: ptBR })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex flex-row">
          {daysOfMonth.map((unitDate: Date) => (
            <div
              key={unitDate.toISOString()}
              className={clsx(
                "flex flex-col items-center justify-center",
                "p-2 text-xs",
                "border-l border-gray-200 flex-shrink-0",
                {
                  "font-bold text-blue-600 bg-blue-50":
                    unitDate.getDate() === today.getDate(),
                }
              )}
              style={{
                width: `${unitCellWidth}px`,
                minWidth: `${unitCellWidth}px`,
              }}
            >
              <p className="leading-none">
                <Tooltip>
                  <TooltipTrigger>
                    <span className="text-gray-600  uppercase text-base">
                      {format(unitDate, "EEE", { locale: ptBR }).slice(0, 1)}{" "}
                    </span>
                    <span className="font-bold  uppercase text-base">
                      {format(unitDate, "d", { locale: ptBR })}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="capitalize">
                      {format(unitDate, "EEE", { locale: ptBR })}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TimelineHeader;
