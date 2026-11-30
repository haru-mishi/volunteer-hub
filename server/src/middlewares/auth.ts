import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { verifyToken } from "../lib/jwt.js";
import { HttpError } from "./error.js";

/** Fields that are safe to send to the client (never passwordHash). */
export const publicUserSelect = {
  id: true,
  email: true,
  name: true,
  phone: true,
  role: true,
  createdAt: true,
} as const;

/** Verifies "Authorization: Bearer <token>" and loads the user fresh from the DB (so role changes apply immediately). */
export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw new HttpError(401, "กรุณาเข้าสู่ระบบ");
  const userId = verifyToken(header.slice("Bearer ".length));
  const user = await prisma.user.findUnique({ where: { id: userId }, select: publicUserSelect });
  if (!user) throw new HttpError(401, "ไม่พบบัญชีผู้ใช้ กรุณาเข้าสู่ระบบใหม่");
  req.user = user;
  next();
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (req.user?.role !== "ADMIN") throw new HttpError(403, "เฉพาะผู้ดูแลระบบเท่านั้น");
  next();
}

/** Use after requireAuth: returns the logged-in user or throws 401. */
export function currentUser(req: Request): NonNullable<Request["user"]> {
  if (!req.user) throw new HttpError(401, "กรุณาเข้าสู่ระบบ");
  return req.user;
}
