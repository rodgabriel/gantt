"use client";

import TimelineBody from "@/components/Timeline/Body";
import TimelineHeader from "@/components/Timeline/Header";
import React from "react";

const GanttPage: React.FC = () => {
  return (
    <div className="h-screen flex flex-col font-body">
      <TimelineHeader />
      <TimelineBody />
    </div>
  );
};

export default GanttPage;
