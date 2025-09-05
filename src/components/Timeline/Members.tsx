"use client";
import { Members } from "@/generated/prisma";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import { PlusIcon } from "lucide-react";
import { useEffect, useState } from "react";
import Draggable from "../Draggable";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import CreateNewMember from "./CreateNewMember";

const TimelineMembers = () => {
  const [members, setMembers] = useState<Members[]>([]);

  useEffect(() => {
    api.get("/members").then((response) => setMembers(response.data));
  }, []);

  return (
    <div className="flex flex-row justify-start items-center gap-4">
      {members
        .sort((a, b) => (a.name > b.name ? 1 : -1))
        .map(({ id, name, color }) => {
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
                  "rounded-full w-12 h-12 flex justify-center items-center cursor-grab select-none font-bold text-xl"
                )}
              >
                {initials}
              </div>
            </Draggable>
          );
        })}
      <Dialog>
        <DialogTrigger>
          <div
            className={cn(
              "bg-gray-200",
              "rounded-full w-12 h-12 flex justify-center items-center cursor-pointer select-none font-bold transition-colors hover:bg-gray-300"
            )}
          >
            <PlusIcon />
          </div>
        </DialogTrigger>
        <DialogContent>
          <CreateNewMember />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TimelineMembers;
