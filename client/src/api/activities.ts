import { api } from "./client";
import type { Activity, ActivityFilters, ActivityInput, Category, Organization } from "../types/activity";

export function fetchActivities(filters: ActivityFilters): Promise<Activity[]> {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.categoryId) params.set("categoryId", String(filters.categoryId));
  const qs = params.toString();
  return api<Activity[]>(`/api/activities${qs ? `?${qs}` : ""}`);
}

export const fetchActivity = (id: number): Promise<Activity> => api<Activity>(`/api/activities/${id}`);

export const createActivity = (input: ActivityInput): Promise<Activity> =>
  api<Activity>("/api/activities", { method: "POST", body: JSON.stringify(input) });

export const updateActivity = (id: number, input: Partial<ActivityInput>): Promise<Activity> =>
  api<Activity>(`/api/activities/${id}`, { method: "PATCH", body: JSON.stringify(input) });

export const deleteActivity = (id: number): Promise<void> => api<void>(`/api/activities/${id}`, { method: "DELETE" });

export const fetchCategories = (): Promise<Category[]> => api<Category[]>("/api/categories");

export const fetchOrganizations = (): Promise<Organization[]> => api<Organization[]>("/api/organizations");
