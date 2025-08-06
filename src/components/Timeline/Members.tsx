import { Members } from "@/generated/prisma";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import Draggable from "../Draggable";

const TimelineMembers = () => {
  const [members, setMembers] = useState<Members[]>([]);

  useEffect(() => {
    api.get("/members").then((response) => setMembers(response.data));
  }, []);

  return (
    <div className="flex flex-row justify-start items-center gap-4">
      {members.map(({ id, name, color }) => {
        const initials = name
          .split(" ")
          .filter((word) => word.length > 0)
          .map((word) => word[0].toUpperCase())
          .join("")
          .slice(0, 2);

        return (
          <Draggable key={id} id={id}>
            <div
              style={{ backgroundColor: color ?? "" }}
              className={cn(
                color === null && "bg-gray-500",
                "rounded-full w-12 h-12 flex justify-center items-center cursor-grab select-none font-bold"
              )}
            >
              {initials}
            </div>
          </Draggable>
        );
      })}
    </div>
  );
};

export default TimelineMembers;
