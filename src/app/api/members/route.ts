import prisma from "@/lib/prisma";
import { IMembersPostRequest } from "./types";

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
