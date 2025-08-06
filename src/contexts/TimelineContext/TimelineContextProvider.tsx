"use client";
import { Store, useGanttStore } from "@/store/useGanttStore";
import moment from "moment";
import "moment/locale/pt-br";
import React, { createContext, useMemo } from "react";
import { TimelineContextType } from "./types";

moment.locale("pt-br");

export const TimelineContext = createContext<TimelineContextType | null>(null);

interface TimelineContextProviderProps {
  children: React.ReactNode;
}

export const TimelineContextProvider: React.FC<
  TimelineContextProviderProps
> = ({ children }) => {
  const { selectedMonth } = useGanttStore<Store>((state) => state);

  const value = useMemo<TimelineContextType>(() => {
    const currentMonth = moment().format("MMMM/YY");
    const previousMonth = moment().subtract(1, "month").format("MMMM/YY");
    const nextMonth = moment().add(1, "month").format("MMMM/YY");

    const monthStart = moment(selectedMonth, "MMMM/YY")
      .startOf("month")
      .toDate();
    const monthEnd = moment(selectedMonth, "MMMM/YY").endOf("month").toDate();

    const daysOfMonth: Date[] = [];
    const currentDay = moment(monthStart);
    while (currentDay.isSameOrBefore(monthEnd, "day")) {
      daysOfMonth.push(currentDay.toDate());
      currentDay.add(1, "day");
    }

    const today = moment().startOf("day").toDate();

    const start = moment(monthStart).startOf("isoWeek");
    const end = moment(monthEnd).endOf("month");

    const weeks: Date[] = [];
    const current = start.clone();
    while (current.isSameOrBefore(end, "day")) {
      weeks.push(current.toDate());
      current.add(1, "week");
    }

    return {
      selectedMonth,
      currentMonth,
      previousMonth,
      nextMonth,
      today,
      monthStart,
      monthEnd,
      daysOfMonth,
      weeks,
    };
  }, [selectedMonth]);

  return (
    <TimelineContext.Provider value={value}>
      {children}
    </TimelineContext.Provider>
  );
};
