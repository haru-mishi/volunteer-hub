import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

export async function listCategories(_req: Request, res: Response): Promise<void> {
  const categories = await prisma.category.findMany({
    orderBy: { id: "asc" },
    include: { _count: { select: { activities: true } } },
  });
  res.json(categories);
}

export async function listOrganizations(_req: Request, res: Response): Promise<void> {
  const organizations = await prisma.organization.findMany({ orderBy: { name: "asc" } });
  res.json(organizations);
}
