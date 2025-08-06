"use client";

import { Assignments, Members, Tasks } from "@/generated/prisma";
import api from "@/lib/api";
import { useEffect, useState } from "react";
import TimelineHeader from "./Header";
import TimelineTask from "./Task";

const TimelineBody = () => {
  const [tasks, setTasks] = useState<
    Array<Tasks & { assignments: Array<Assignments & { member: Members }> }>
  >([]);

  const getTasks = async () => {
    await api
      .get("/tasks")
      .then((response) => setTasks(response.data))
      .catch((error) => console.error(error));
  };

  useEffect(() => {
    getTasks();
  }, []);

  return (
    <div className="flex flex-col">
      <TimelineHeader />
      <div className="flex flex-col w-full h-full  border-l relative">
        {tasks.map((task) => (
          <TimelineTask key={task.id} task={task} refreshTasks={getTasks} />
        ))}
      </div>
    </div>
  );
};

export default TimelineBody;
