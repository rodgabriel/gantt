import { useTimeline } from "@/contexts/TimelineContext/useTimeline";
import { Store, useGanttStore } from "@/store/useGanttStore";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import moment from "moment";

const TimelineSettings = () => {
  const { setSelectedMonth } = useGanttStore<Store>((state) => state);

  const { previousMonth, nextMonth, selectedMonth } = useTimeline();

  return (
    <div className="flex flex-col gap-2 justify-center items-center">
      <div className="flex gap-2 justify-center items-center">
        <button
          className="bg-blue-200 text-sm cursor-pointer px-6 h-6 w-full rounded-2xl flex justify-between items-center"
          onClick={() => {
            setSelectedMonth(previousMonth);
          }}
        >
          <ChevronLeftIcon size={18} className="text-blue-700" />
          <p className="leading-3 capitalize">{previousMonth}</p>
        </button>
        <button
          className="bg-blue-200 text-sm cursor-pointer px-6 h-6 w-full rounded-2xl flex justify-between items-center gap-4"
          onClick={() => {
            setSelectedMonth(nextMonth);
          }}
        >
          <p className="leading-3 capitalize">{nextMonth}</p>
          <ChevronRightIcon size={18} className="text-blue-700" />
        </button>
      </div>
      <div className="w-full flex justify-between">
        <p className="text-sm capitalize">Exibindo: </p>
        <p className="text-sm capitalize">
          <strong>{moment(selectedMonth, "MM/YY").format("MMMM/YYYY")}</strong>
        </p>
      </div>
    </div>
  );
};

export default TimelineSettings;
