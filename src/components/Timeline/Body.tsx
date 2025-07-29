import { useGanttStore } from "@/store/useGanttStore";
import { Task } from "@/types/task";
import moment from "moment";

const TimelineBody = () => {
  const { unitCellWidth } = useGanttStore();
  const tasks: Task[] = [
    {
      id: "1",
      name: "Task 1",
      startDate: "2025-07-14T00:00:00Z",
      endDate: "2025-07-22T00:00:00Z",
      projectId: "P1",
      assignments: [
        {
          memberId: "M1",
          start: "2025-07-14T00:00:00Z",
          end: "2025-07-17T00:00:00Z",
        },
        {
          memberId: "M2",
          start: "2025-07-17T00:00:00Z",
          end: "2025-07-22T00:00:00Z",
        },
        {
          memberId: "M3",
          start: "2025-07-14T00:00:00Z",
          end: "2025-07-22T00:00:00Z",
        },
      ],
    },
    {
      id: "2",
      name: "Task 2",
      startDate: "2025-07-01T00:00:00Z",
      endDate: "2025-07-09T00:00:00Z",
      projectId: "P1",
    },
    {
      id: "3",
      name: "Task 3",
      startDate: "2025-07-06T00:00:00Z",
      endDate: "2025-07-17T00:00:00Z",
      projectId: "P1",
    },
    {
      id: "4",
      name: "Task 4",
      startDate: "2025-06-28T00:00:00Z",
      endDate: "2025-07-04T00:00:00Z",
      projectId: "P1",
    },
  ];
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
