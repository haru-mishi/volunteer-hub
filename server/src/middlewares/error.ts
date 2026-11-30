import type { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { z, ZodError } from "zod";

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function notFound(req: Request, res: Response): void {
  res.status(404).json({ message: `ไม่พบเส้นทาง ${req.method} ${req.originalUrl}` });
}

// Express 5 forwards rejected async handlers here automatically.
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ZodError) {
    res.status(400).json({ message: "ข้อมูลไม่ถูกต้อง", errors: z.flattenError(err).fieldErrors });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ message: "รูปแบบ JSON ไม่ถูกต้อง" });
    return;
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const map: Record<string, [number, string]> = {
      P2025: [404, "ไม่พบข้อมูล"],
      P2003: [400, "หมวดหมู่หรือองค์กรที่อ้างอิงไม่มีอยู่จริง"],
      P2002: [409, "ข้อมูลซ้ำกับที่มีอยู่แล้ว"],
    };
    const hit = map[err.code];
    if (hit) {
      res.status(hit[0]).json({ message: hit[1] });
      return;
    }
  }
  console.error(err);
  res.status(500).json({ message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์" });
}
