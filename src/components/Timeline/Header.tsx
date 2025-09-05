"use client";
import { useTimeline } from "@/contexts/TimelineContext/useTimeline";
import { Store, useGanttStore } from "@/store/useGanttStore";
import clsx from "clsx";
import { PlusCircleIcon } from "lucide-react";
import moment from "moment";
import "moment/locale/pt-br";
import React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

const TimelineHeader: React.FC = () => {
  moment.locale("pt-br");
  const { unitCellWidth } = useGanttStore<Store>((state) => state);

  const { weeks, daysOfMonth, today, monthStart, monthEnd } = useTimeline();

  return (
    <div className="border-b border-gray-100 min-h-16 h-16 flex flex-row border-r">
      <div className="min-w-80 max-w-80 w-80 flex justify-end items-center px-4 py-1">
        <button className="border border-gray-200 text-sm cursor-pointer px-6 py-5 h-6 w-fit rounded-2xl flex gap-4 items-center transition-all hover:bg-gray-100">
          <PlusCircleIcon size={24} className="text-blue-700" />
          <p className="leading-3 capitalize">Adicionar task</p>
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
              if (current.day() !== 0 && current.day() !== 6) {
                daysInThisWeek.push(current.toDate());
              }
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
                {daysInThisWeek.length > 1 && (
                  <div className="py-1">
                    {`${moment(clampedStart).format("D MMM")} - ${moment(
                      clampedEnd
                    ).format("D MMM")}`}
                  </div>
                )}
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
                      <span className="text-gray-600  uppercase text-sm mr-1">
                        {moment(unitDate).format("ddd").slice(0, 1)}
                      </span>
                    )}
                    <span className="font-bold  uppercase text-base">
                      {moment(unitDate).format("D")}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="capitalize">
                      {moment(unitDate).format("dddd")}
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
