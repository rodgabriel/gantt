"use client";
import { useContext } from "react";
import { TimelineContext } from "./TimelineContextProvider";
import { TimelineContextType } from "./types";

export const useTimeline = (): TimelineContextType => {
  const context = useContext(TimelineContext);
  if (!context) {
    throw new Error(
      "useTimeline must be used within a TimelineContextProvider"
    );
  }
  return context;
};
