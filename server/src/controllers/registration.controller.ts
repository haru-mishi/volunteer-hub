import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { currentUser, publicUserSelect } from "../middlewares/auth.js";
import { HttpError } from "../middlewares/error.js";
import { registrationSchema } from "../validators/auth.schema.js";
import { idParamSchema } from "../validators/activity.schema.js";

const activityInclude = { activity: { include: { category: true, organization: true } } } as const;

/** Loads a registration and checks that the caller owns it (admins may touch any). */
async function findOwnedRegistration(req: Request) {
  const user = currentUser(req);
  const { id } = idParamSchema.parse(req.params);
  const registration = await prisma.registration.findUnique({ where: { id } });
  if (!registration) throw new HttpError(404, "ไม่พบการลงทะเบียนนี้");
  if (registration.userId !== user.id && user.role !== "ADMIN") {
    throw new HttpError(403, "คุณแก้ไขได้เฉพาะการลงทะเบียนของตัวเองเท่านั้น");
  }
  return registration;
}

export async function joinActivity(req: Request, res: Response): Promise<void> {
  const user = currentUser(req);
  const { id: activityId } = idParamSchema.parse(req.params);
  const { note } = registrationSchema.parse(req.body ?? {});

  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    include: { _count: { select: { registrations: true } } },
  });
  if (!activity) throw new HttpError(404, "ไม่พบกิจกรรมนี้");
  if (activity.status !== "OPEN") throw new HttpError(409, "กิจกรรมนี้ปิดรับสมัครแล้ว");
  // ponytail: count-then-insert can overshoot capacity under concurrent joins; wrap in a serializable transaction if that matters.
  if (activity._count.registrations >= activity.capacity) throw new HttpError(409, "กิจกรรมนี้มีผู้เข้าร่วมเต็มแล้ว");

  const existing = await prisma.registration.findUnique({
    where: { userId_activityId: { userId: user.id, activityId } },
  });
  if (existing) throw new HttpError(409, "คุณเข้าร่วมกิจกรรมนี้แล้ว");

  const registration = await prisma.registration.create({
    data: { userId: user.id, activityId, note },
    include: activityInclude,
  });
  res.status(201).json(registration);
}

export async function listMyRegistrations(req: Request, res: Response): Promise<void> {
  const user = currentUser(req);
  const registrations = await prisma.registration.findMany({
    where: { userId: user.id },
    include: activityInclude,
    orderBy: { activity: { date: "asc" } },
  });
  res.json(registrations);
}

export async function listActivityRegistrations(req: Request, res: Response): Promise<void> {
  const { id: activityId } = idParamSchema.parse(req.params);
  const registrations = await prisma.registration.findMany({
    where: { activityId },
    include: { user: { select: publicUserSelect } },
    orderBy: { createdAt: "asc" },
  });
  res.json(registrations);
}

export async function updateRegistration(req: Request, res: Response): Promise<void> {
  const { id } = await findOwnedRegistration(req);
  const { note } = registrationSchema.parse(req.body);
  const registration = await prisma.registration.update({ where: { id }, data: { note }, include: activityInclude });
  res.json(registration);
}

export async function cancelRegistration(req: Request, res: Response): Promise<void> {
  const { id } = await findOwnedRegistration(req);
  await prisma.registration.delete({ where: { id } });
  res.status(204).end();
}
