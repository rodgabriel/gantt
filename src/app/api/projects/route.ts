import type { NextApiRequest, NextApiResponse } from "next";
import prisma from "@/lib/prisma";

export default async function handler(_: NextApiRequest, res: NextApiResponse) {
  const projects = await prisma.projects.findMany({
    include: { members: true, tasks: true },
  });

  res.status(200).json(projects);
}
