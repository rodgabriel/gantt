import { Members } from "@/generated/prisma";
import api from "@/lib/api";
import { useEffect, useState } from "react";

const TimelineMembers = () => {
  const [members, setMembers] = useState<Members[]>([]);

  useEffect(() => {
    api.get("/members").then((response) => setMembers(response.data));
  }, []);
  return (
    <div className="flex flex-row justify-start items-center gap-4">
      {members.map(({ id, name }) => {
        const initials = name
          .split(" ")
          .filter((word) => word.length > 0)
          .map((word) => word[0].toUpperCase())
          .join("")
          .slice(0, 2);
        return (
          <div
            key={id}
            className="bg-amber-500 rounded-full w-12 h-12 flex justify-center items-center cursor-grab select-none"
          >
            {initials}
          </div>
        );
      })}
    </div>
  );
};

export default TimelineMembers;
