import prisma from "@/lib/prisma";
import { IMembersPostRequest } from "./types";
import { NextResponse } from "next/server";

export async function GET() {
  const members = await prisma.members.findMany();

  return new Response(JSON.stringify(members), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(request: Request) {
  const { projectId, name, color } =
    (await request.json()) as IMembersPostRequest;

  const existingMember = await prisma.members.findFirst({
    where: {
      name,
      projectId,
    },
  });

  if (existingMember) {
    return NextResponse.json(
      {
        data: {
          errors: ["Já existe um integrante com este nome nesse projeto."],
        },
      },
      {
        status: 400,
      }
    );
  }

  const member = await prisma.members.create({
    data: {
      name,
      projectId,
      color: color ?? null,
    },
  });

  return new Response(JSON.stringify(member), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
