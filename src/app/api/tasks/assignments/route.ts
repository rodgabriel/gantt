import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import moment from "moment";
import { ITaskAssignmentPostRequest, ITaskAssignmentPutRequest } from "./types";

export async function PUT(request: Request) {
  const data = (await request.json()) as ITaskAssignmentPutRequest;
  const startDate = moment(data.startDate)
    .utc()
    .set({ hour: 0, minute: 0, second: 0 })
    .toISOString();
  const endDate = moment(data.endDate)
    .utc()
    .set({ hour: 0, minute: 0, second: 0 })
    .toISOString();

  if (endDate < startDate) {
    return NextResponse.json({
      status: 400,
      data: {
        errors: ["End Date cannot be before Start Date!"],
      },
    });
  }

  const assignment = await prisma.assignments.update({
    where: {
      id: data.assignmentId,
    },
    data: {
      startDate,
      endDate,
    },
  });

  return NextResponse.json({
    status: 200,
    data: assignment,
  });
}

export async function POST(request: Request) {
  const data = (await request.json()) as ITaskAssignmentPostRequest;

  const baseDate = moment.utc(data.selectedMonth, "MM/YY").set({
    date: data.startDate,
    hour: 0,
    minute: 0,
    second: 0,
    millisecond: 0,
  });

  const startDate = baseDate.toISOString();
  const endDate = baseDate.clone().add(1, "day").toISOString();

  await prisma.assignments.create({
    data: {
      taskId: data.taskId,
      memberId: data.memberId,
      startDate,
      endDate,
    },
  });

  const task = await prisma.tasks.findUnique({
    where: { id: data.taskId },
  });

  const updateData: Record<string, string> = {};

  if (!task?.startDate || startDate < task.startDate) {
    updateData.startDate = startDate;
  }

  if (!task?.endDate || endDate > task.endDate) {
    updateData.endDate = endDate;
  }

  if (Object.keys(updateData).length > 0) {
    await prisma.tasks.update({
      where: { id: data.taskId },
      data: updateData,
    });
  }

  return NextResponse;
}
