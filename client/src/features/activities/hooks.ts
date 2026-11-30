import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as activitiesApi from "../../api/activities";
import type { ActivityFilters, ActivityInput } from "../../types/activity";

// TanStack Query = the ONLY owner of server data (single source of truth).
export const activityKeys = {
  all: ["activities"] as const,
  list: (filters: ActivityFilters) => ["activities", "list", filters] as const,
  detail: (id: number) => ["activities", "detail", id] as const,
};

export const useActivities = (filters: ActivityFilters) =>
  useQuery({ queryKey: activityKeys.list(filters), queryFn: () => activitiesApi.fetchActivities(filters) });

export const useActivity = (id: number) =>
  useQuery({
    queryKey: activityKeys.detail(id),
    queryFn: () => activitiesApi.fetchActivity(id),
    enabled: Number.isInteger(id) && id > 0,
  });

export const useCategories = () =>
  useQuery({ queryKey: ["categories"], queryFn: activitiesApi.fetchCategories, staleTime: 5 * 60_000 });

export const useOrganizations = () =>
  useQuery({ queryKey: ["organizations"], queryFn: activitiesApi.fetchOrganizations, staleTime: 5 * 60_000 });

/** Every mutation invalidates the activity cache → lists/detail refetch without a page refresh. */
function useInvalidateActivities(): () => Promise<void> {
  const qc = useQueryClient();
  return async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: activityKeys.all }),
      qc.invalidateQueries({ queryKey: ["categories"] }),
      qc.invalidateQueries({ queryKey: ["me", "registrations"] }),
    ]);
  };
}

export function useCreateActivity() {
  const invalidate = useInvalidateActivities();
  return useMutation({ mutationFn: activitiesApi.createActivity, onSuccess: invalidate });
}

export function useUpdateActivity() {
  const invalidate = useInvalidateActivities();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<ActivityInput> }) =>
      activitiesApi.updateActivity(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteActivity() {
  const invalidate = useInvalidateActivities();
  return useMutation({ mutationFn: activitiesApi.deleteActivity, onSuccess: invalidate });
}
