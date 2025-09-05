"use client";

import { useTimeline } from "@/contexts/TimelineContext/useTimeline";
import { Assignments, Members, Tasks } from "@/generated/prisma";
import api from "@/lib/api";
import moment from "moment";
import { useCallback, useEffect, useState } from "react";
import TimelineHeader from "./Header";
import TimelineTask from "./Task";

const TimelineBody = () => {
  const { monthStart, monthEnd, selectedMonth } = useTimeline();

  const [tasks, setTasks] = useState<
    Array<Tasks & { assignments: Array<Assignments & { member: Members }> }>
  >([]);

  const getTasks = useCallback(() => {
    const query = new URLSearchParams();
    query.append("start-date", moment(monthStart).toString());
    query.append("end-date", moment(monthEnd).toString());

    const url = "/tasks" + (query.toString() ? `?${query.toString()}` : "");

    api
      .get(url)
      .then((response) => setTasks(response.data))
      .catch((error) => console.error(error));
  }, [monthStart, monthEnd, setTasks]);

  useEffect(() => {
    getTasks();
  }, [getTasks, selectedMonth]);

  const sortedTasks = [...(tasks ?? [])].sort((a, b) => {
    const getSortedMemberNames = (
      task: Tasks & { assignments: Array<Assignments & { member: Members }> }
    ) =>
      task.assignments
        .map((asg) => asg.member.name?.trim())
        .filter(Boolean)
        .sort()
        .join(",");

    const membersA = getSortedMemberNames(a);
    const membersB = getSortedMemberNames(b);

    const memberCompare = membersA.localeCompare(membersB);
    if (memberCompare !== 0) return memberCompare;

    const getMinStartDate = (
      task: Tasks & { assignments: Array<Assignments & { member: Members }> }
    ) => {
      const dates = task.assignments
        .map((asg) => ({
          name: asg.member.name?.trim(),
          date: new Date(asg.startDate).getTime(),
        }))
        .filter((asg) => asg.name);
      return dates.length > 0
        ? Math.min(...dates.map((d) => d.date))
        : Infinity;
    };

    return getMinStartDate(a) - getMinStartDate(b);
  });

  return (
    <div className="flex flex-col">
      <TimelineHeader />
      <div className="flex flex-col w-full h-full  border-l relative">
        {sortedTasks.map((task) => (
          <TimelineTask
            key={task.id}
            task={task}
            refreshTasks={() => getTasks()}
          />
        ))}
      </div>
    </div>
  );
};

export default TimelineBody;
