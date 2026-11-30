import jwt from "jsonwebtoken";
import { z } from "zod";
import { HttpError } from "../middlewares/error.js";

const SECRET: string =
  process.env.JWT_SECRET ??
  (() => {
    throw new Error("JWT_SECRET is missing. Add it to server/.env (see .env.example).");
  })();

const payloadSchema = z.object({ userId: z.number().int().positive() });

export const signToken = (userId: number): string => jwt.sign({ userId }, SECRET, { expiresIn: "7d" });

export function verifyToken(token: string): number {
  try {
    return payloadSchema.parse(jwt.verify(token, SECRET)).userId;
  } catch {
    throw new HttpError(401, "เซสชันหมดอายุหรือไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่");
  }
}
