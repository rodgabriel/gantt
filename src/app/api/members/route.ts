import prisma from "@/lib/prisma";

export async function GET() {
  const members = await prisma.members.findMany();

  return new Response(JSON.stringify(members), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
