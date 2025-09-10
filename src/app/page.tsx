"use client";

import TimelineBody from "@/components/Timeline/Body";
import TimelineTopbar from "@/components/Timeline/Topbar";
import { TimelineContextProvider } from "@/contexts/TimelineContext/TimelineContextProvider";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import React from "react";

const GanttPage: React.FC = () => {
  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: {
      distance: 5,
    },
  });
  const sensors = useSensors(pointerSensor);
  return (
    <DndContext sensors={sensors}>
      <TimelineContextProvider>
        <div className="h-screen flex flex-col font-body">
          <TimelineTopbar />
          <div className="flex-1 h-full w-full flex flex-row">
            <TimelineBody />
          </div>
        </div>
      </TimelineContextProvider>
    </DndContext>
  );
};

export default GanttPage;
