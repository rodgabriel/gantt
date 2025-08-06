import TimelineMembers from "./Members";
import TimelineSettings from "./Settings";

const TimelineTopbar = () => {
  return (
    <div className="flex justify-end items-center p-4 gap-8 border-b">
      <TimelineMembers />
      <div className="flex-1 w-full" />
      <TimelineSettings />
    </div>
  );
};

export default TimelineTopbar;
