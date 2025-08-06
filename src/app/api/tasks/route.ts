import prisma from "@/lib/prisma";

export async function GET() {
  const tasks = await prisma.tasks.findMany({
    include: {
      assignments: {
        include: {
          member: true,
        },
      },
    },
  });

  return new Response(JSON.stringify(tasks), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
