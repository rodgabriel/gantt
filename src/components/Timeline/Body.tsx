"use client";

import { Assignments, Tasks } from "@/generated/prisma";
import api from "@/lib/api";
import { useGanttStore } from "@/store/useGanttStore";
import moment from "moment";
import { useEffect, useState } from "react";

const TimelineBody = () => {
  const { unitCellWidth } = useGanttStore();
  const [tasks, setTasks] = useState<
    Array<Tasks & { assignments: Assignments[] }>
  >([]);

  useEffect(() => {
    api
      .get("/tasks")
      .then((response) => setTasks(response.data))
      .catch((error) => console.error(error));
  }, []);
  return (
    <div className="flex flex-1">
      <div className="flex flex-col w-full gap-4 py-2">
        {tasks
          .sort((a, b) =>
            moment(a.startDate).isBefore(moment(b.startDate)) ? -1 : 1
          )
          .map(({ id, name, startDate, endDate, assignments }) => {
            const taskDuration =
              moment
                .utc(endDate)
                .endOf("day")
                .diff(moment.utc(startDate).startOf("day"), "days") + 1;

            const taskWidth = taskDuration * unitCellWidth;

            const differenceFromStartOfMonth = moment
              .utc(startDate)
              .startOf("day")
              .diff(moment.utc().startOf("month").startOf("day"), "days");

            const taskOffsetLeft = differenceFromStartOfMonth * unitCellWidth;

            return (
              <div key={id} className="relative min-h-8">
                <div
                  className="absolute top-0  bg-amber-200 rounded-xl py-2 px-4 text-black flex flex-col items-start h-fit"
                  style={{
                    left: `${taskOffsetLeft}px`,
                    width: `${taskWidth}px`,
                  }}
                >
                  <p className="text-base">{name}</p>
                  <div>
                    {assignments?.map(({ memberId }) => (
                      <div key={memberId}>{memberId}</div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default TimelineBody;
