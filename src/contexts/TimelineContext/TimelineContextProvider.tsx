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
  moment.locale("pt-br");
  const { selectedMonth } = useGanttStore<Store>((state) => state);

  const value = useMemo<TimelineContextType>(() => {
    const currentMonth = moment().format("MM/YY");
    const previousMonth = moment(selectedMonth, "MM/YY")
      .clone()
      .subtract(1, "month")
      .format("MM/YY");
    const nextMonth = moment(selectedMonth, "MM/YY")
      .clone()
      .add(1, "month")
      .format("MM/YY");

    const monthStart = moment(selectedMonth, "MM/YY").startOf("month").toDate();
    const monthEnd = moment(selectedMonth, "MM/YY").endOf("month").toDate();

    const daysOfMonth: Date[] = [];
    const currentDay = moment(monthStart);
    while (currentDay.isSameOrBefore(monthEnd, "day")) {
      if (currentDay.day() !== 0 && currentDay.day() !== 6) {
        daysOfMonth.push(currentDay.toDate());
      }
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
