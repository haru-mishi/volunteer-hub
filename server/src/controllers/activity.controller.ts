import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../middlewares/error.js";
import {
  activityCreateSchema,
  activityUpdateSchema,
  idParamSchema,
  listQuerySchema,
} from "../validators/activity.schema.js";

const include = {
  category: true,
  organization: true,
  _count: { select: { registrations: true } },
} satisfies Prisma.ActivityInclude;

export async function listActivities(req: Request, res: Response): Promise<void> {
  const { search, categoryId, status } = listQuerySchema.parse(req.query);
  const where: Prisma.ActivityWhereInput = {
    ...(search && {
      OR: [
        { title: { contains: search, mode: "insensitive" } },
        { location: { contains: search, mode: "insensitive" } },
        { province: { contains: search, mode: "insensitive" } },
      ],
    }),
    ...(categoryId && { categoryId }),
    ...(status && { status }),
  };
  const activities = await prisma.activity.findMany({ where, include, orderBy: { date: "asc" } });
  res.json(activities);
}

export async function getActivity(req: Request, res: Response): Promise<void> {
  const { id } = idParamSchema.parse(req.params);
  const activity = await prisma.activity.findUnique({ where: { id }, include });
  if (!activity) throw new HttpError(404, "ไม่พบกิจกรรมนี้");
  res.json(activity);
}

export async function createActivity(req: Request, res: Response): Promise<void> {
  const data = activityCreateSchema.parse(req.body);
  const activity = await prisma.activity.create({ data, include });
  res.status(201).json(activity);
}

export async function updateActivity(req: Request, res: Response): Promise<void> {
  const { id } = idParamSchema.parse(req.params);
  const data = activityUpdateSchema.parse(req.body);
  const activity = await prisma.activity.update({ where: { id }, data, include });
  res.json(activity);
}

export async function deleteActivity(req: Request, res: Response): Promise<void> {
  const { id } = idParamSchema.parse(req.params);
  await prisma.activity.delete({ where: { id } });
  res.status(204).end();
}
