import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { hashPassword, verifyPassword } from "../lib/password.js";
import { signToken } from "../lib/jwt.js";
import { currentUser, publicUserSelect } from "../middlewares/auth.js";
import { HttpError } from "../middlewares/error.js";
import { loginSchema, registerSchema, updateMeSchema } from "../validators/auth.schema.js";

export async function register(req: Request, res: Response): Promise<void> {
  const { password, ...data } = registerSchema.parse(req.body);
  if (await prisma.user.findUnique({ where: { email: data.email } })) {
    throw new HttpError(409, "อีเมลนี้ถูกใช้สมัครแล้ว");
  }
  // Public sign-up always creates a USER; admins are created by seed/DB only.
  const user = await prisma.user.create({
    data: { ...data, passwordHash: await hashPassword(password) },
    select: publicUserSelect,
  });
  res.status(201).json({ token: signToken(user.id), user });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = loginSchema.parse(req.body);
  const found = await prisma.user.findUnique({ where: { email } });
  // Same message for unknown email and wrong password, so emails can't be probed.
  if (!found || !(await verifyPassword(password, found.passwordHash))) {
    throw new HttpError(401, "อีเมลหรือรหัสผ่านไม่ถูกต้อง");
  }
  const { passwordHash: _omit, ...user } = found;
  res.json({ token: signToken(user.id), user });
}

export function me(req: Request, res: Response): void {
  res.json(currentUser(req));
}

export async function updateMe(req: Request, res: Response): Promise<void> {
  const { id } = currentUser(req);
  const { currentPassword, newPassword, ...data } = updateMeSchema.parse(req.body);

  let passwordHash: string | undefined;
  if (newPassword) {
    const stored = await prisma.user.findUniqueOrThrow({ where: { id } });
    if (!(await verifyPassword(currentPassword ?? "", stored.passwordHash))) {
      throw new HttpError(400, "รหัสผ่านปัจจุบันไม่ถูกต้อง");
    }
    passwordHash = await hashPassword(newPassword);
  }

  const user = await prisma.user.update({
    where: { id },
    data: { ...data, ...(passwordHash && { passwordHash }) },
    select: publicUserSelect,
  });
  res.json(user);
}
