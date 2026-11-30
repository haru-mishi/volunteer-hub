import { api } from "./client";
import type {
  AuthResponse,
  LoginInput,
  MyRegistration,
  Participant,
  RegisterInput,
  Registration,
  UpdateProfileInput,
  User,
} from "../types/auth";

const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });
const patch = (body: unknown): RequestInit => ({ method: "PATCH", body: JSON.stringify(body) });

export const login = (input: LoginInput): Promise<AuthResponse> => api("/api/auth/login", post(input));
export const register = (input: RegisterInput): Promise<AuthResponse> => api("/api/auth/register", post(input));
export const fetchMe = (): Promise<User> => api("/api/auth/me");
export const updateMe = (input: UpdateProfileInput): Promise<User> => api("/api/auth/me", patch(input));

export const fetchMyRegistrations = (): Promise<MyRegistration[]> => api("/api/auth/me/registrations");
export const joinActivity = (activityId: number, note: string): Promise<Registration> =>
  api(`/api/activities/${activityId}/registrations`, post({ note }));
export const updateRegistration = (id: number, note: string): Promise<Registration> =>
  api(`/api/registrations/${id}`, patch({ note }));
export const cancelRegistration = (id: number): Promise<void> => api(`/api/registrations/${id}`, { method: "DELETE" });
export const fetchParticipants = (activityId: number): Promise<Participant[]> =>
  api(`/api/activities/${activityId}/registrations`);
