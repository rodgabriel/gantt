import prisma from "@/lib/prisma";

export async function GET() {
  const assignments = await prisma.assignments.findMany({
    include: {
      task: true,
      member: true,
    },
  });

  return new Response(JSON.stringify(assignments), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
