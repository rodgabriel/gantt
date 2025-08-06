"use client";
import { Store, useGanttStore } from "@/store/useGanttStore";
import clsx from "clsx";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import moment from "moment";
import "moment/locale/pt-br";
import React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

const TimelineHeader: React.FC = () => {
  moment.locale("pt-br");
  const { unitCellWidth, selectedMonth } = useGanttStore<Store>(
    (state) => state
  );

  const currentMonth = moment().format("MMMM/YY");
  const previousMonth = moment().subtract(1, "month").format("MMMM/YY");
  const nextMonth = moment().add(1, "month").format("MMMM/YY");

  const monthStart: Date = moment(selectedMonth, "MMMM/YY")
    .startOf("M")
    .toDate();
  const monthEnd: Date = moment(selectedMonth, "MMMM/YY").endOf("M").toDate();
  const daysOfMonth: Date[] = [];
  const currentDay = moment(monthStart);

  while (currentDay.isSameOrBefore(monthEnd, "day")) {
    daysOfMonth.push(currentDay.toDate());
    currentDay.add(1, "day");
  }

  const today: Date = moment(new Date()).startOf("day").toDate();

  const start = moment(monthStart).startOf("isoWeek");
  const end = moment(monthEnd).endOf("month");

  const weeks: Date[] = [];

  const current = start.clone();
  while (current.isSameOrBefore(end, "day")) {
    weeks.push(current.toDate());
    current.add(1, "week");
  }

  return (
    <div className="border-b border-gray-100 min-h-16 h-16 flex flex-row">
      <div className="min-w-56 max-w-56 w-56 flex flex-col justify-between items-center px-4 py-1">
        <button className="bg-blue-200 text-sm cursor-pointer px-6 h-6 w-full rounded-2xl flex justify-between items-center">
          <ChevronLeftIcon size={18} className="text-blue-700" />
          <p className="leading-3 capitalize">{previousMonth}</p>
        </button>
        <button className="bg-blue-200 text-sm cursor-pointer px-6 h-6 w-full rounded-2xl flex justify-between items-center gap-4">
          <p className="leading-3 capitalize">{nextMonth}</p>
          <ChevronRightIcon size={18} className="text-blue-700" />
        </button>
      </div>
      <div className="z-10 overflow-visible sticky top-0 flex  flex-col flex-nowrap min-w-max flex-1">
        <div className="flex flex-row">
          {weeks.map((weekStartDate) => {
            const weekStart = moment(weekStartDate);
            const weekEnd = weekStart.clone().add(6, "days");

            const clampedStart = moment.max(weekStart, moment(monthStart));
            const clampedEnd = moment.min(weekEnd, moment(monthEnd));

            const daysInThisWeek: Date[] = [];
            const current = clampedStart.clone();

            while (current.isSameOrBefore(clampedEnd, "day")) {
              daysInThisWeek.push(current.toDate());
              current.add(1, "day");
            }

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
                  {`${moment(clampedStart).format("D MMM")} - ${moment(
                    clampedEnd
                  ).format("D MMM")}`}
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
                    {unitCellWidth >= 50 && (
                      <span className="text-gray-600  uppercase text-sm">
                        {moment(unitDate).format("ddd").slice(0, 1)}
                      </span>
                    )}
                    <span className="font-bold  uppercase text-base">
                      {moment(unitDate).format("D")}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="capitalize">
                      {moment(unitDate).format("ddd")}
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
