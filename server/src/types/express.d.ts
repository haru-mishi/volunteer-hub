import type { Role } from "@prisma/client";

declare global {
  namespace Express {
    interface Request {
      /** Set by requireAuth middleware */
      user?: {
        id: number;
        email: string;
        name: string;
        phone: string | null;
        role: Role;
        createdAt: Date;
      };
    }
  }
}

export {};
