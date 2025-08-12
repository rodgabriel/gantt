import prisma from "@/lib/prisma";
import moment from "moment";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const startDate = searchParams.get("start-date");
  const endDate = searchParams.get("end-date");

  if (!startDate || !endDate) {
    return new Response(
      JSON.stringify({ error: "Missing start-date or end-date" }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const start = moment(startDate).utc().startOf("day").toISOString();
  const end = moment(endDate).utc().startOf("day").toISOString();

  const tasks = await prisma.tasks.findMany({
    where: {
      startDate: {
        gte: start,
      },
      endDate: {
        lte: end,
      },
    },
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
    headers: {
      "Content-Type": "application/json",
      Custom: JSON.stringify({ start, end }),
    },
  });
}
