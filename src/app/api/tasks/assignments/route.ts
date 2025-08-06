import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import moment from "moment";

interface ITaskAssignmentRequest {
  taskId: string;
  memberId: string;
  startDate: number;
}

export async function POST(request: Request) {
  const data = (await request.json()) as ITaskAssignmentRequest;

  const startDate = moment
    .utc()
    .set({
      date: data.startDate,
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0,
    })
    .toISOString();

  const endDate = moment
    .utc()
    .set({
      date: data.startDate + 1,
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0,
    })
    .toISOString();

  await prisma.assignments.create({
    data: {
      taskId: data.taskId,
      memberId: data.memberId,
      startDate,
      endDate,
    },
  });

  return NextResponse.json({ message: "POST assignment", data });
}
