import type { Activity } from "./activity";

export type Role = "USER" | "ADMIN";

export interface User {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  role: Role;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
  phone: string;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface Registration {
  id: number;
  note: string | null;
  createdAt: string;
  userId: number;
  activityId: number;
}

/** GET /api/auth/me/registrations */
export interface MyRegistration extends Registration {
  activity: Omit<Activity, "_count">;
}

/** GET /api/activities/:id/registrations (admin) */
export interface Participant extends Registration {
  user: User;
}
