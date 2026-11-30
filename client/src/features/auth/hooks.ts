import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as authApi from "../../api/auth";
import { useAuthStore } from "../../stores/authStore";
import { activityKeys } from "../activities/hooks";
import type { AuthResponse } from "../../types/auth";

export const authKeys = {
  me: ["me"] as const,
  myRegistrations: ["me", "registrations"] as const,
  participants: (activityId: number) => ["participants", activityId] as const,
};

/** The logged-in user (server state). Undefined when logged out. */
export function useAuth() {
  const token = useAuthStore((s) => s.token);
  const me = useQuery({
    queryKey: authKeys.me,
    queryFn: authApi.fetchMe,
    enabled: !!token,
    staleTime: 5 * 60_000,
    retry: false,
  });
  const user = token ? me.data : undefined;
  return {
    user,
    isLoggedIn: !!user,
    isAdmin: user?.role === "ADMIN",
    // A token exists but the profile hasn't arrived yet
    isLoading: !!token && me.isLoading,
  };
}

function useOnAuthSuccess() {
  const qc = useQueryClient();
  const setToken = useAuthStore((s) => s.setToken);
  return ({ token, user }: AuthResponse) => {
    setToken(token);
    qc.setQueryData(authKeys.me, user);
    void qc.invalidateQueries({ queryKey: authKeys.myRegistrations });
  };
}

export function useLogin() {
  return useMutation({ mutationFn: authApi.login, onSuccess: useOnAuthSuccess() });
}

export function useRegister() {
  return useMutation({ mutationFn: authApi.register, onSuccess: useOnAuthSuccess() });
}

export function useLogout() {
  const qc = useQueryClient();
  const clearToken = useAuthStore((s) => s.clearToken);
  return () => {
    clearToken();
    qc.removeQueries({ queryKey: authKeys.me }); // also removes ["me", "registrations"]
    qc.removeQueries({ queryKey: ["participants"] });
  };
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authApi.updateMe,
    onSuccess: (user) => qc.setQueryData(authKeys.me, user),
  });
}

// ---- Registrations ----

export function useMyRegistrations() {
  const token = useAuthStore((s) => s.token);
  return useQuery({ queryKey: authKeys.myRegistrations, queryFn: authApi.fetchMyRegistrations, enabled: !!token });
}

export function useParticipants(activityId: number, enabled: boolean) {
  return useQuery({
    queryKey: authKeys.participants(activityId),
    queryFn: () => authApi.fetchParticipants(activityId),
    enabled,
  });
}

/** Joining/cancelling changes seat counts too, so refresh activities as well as "my registrations". */
function useInvalidateRegistrations() {
  const qc = useQueryClient();
  return async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: authKeys.myRegistrations }),
      qc.invalidateQueries({ queryKey: activityKeys.all }),
      qc.invalidateQueries({ queryKey: ["participants"] }),
    ]);
  };
}

export function useJoinActivity() {
  const invalidate = useInvalidateRegistrations();
  return useMutation({
    mutationFn: ({ activityId, note }: { activityId: number; note: string }) => authApi.joinActivity(activityId, note),
    onSuccess: invalidate,
  });
}

export function useUpdateRegistration() {
  const invalidate = useInvalidateRegistrations();
  return useMutation({
    mutationFn: ({ id, note }: { id: number; note: string }) => authApi.updateRegistration(id, note),
    onSuccess: invalidate,
  });
}

export function useCancelRegistration() {
  const invalidate = useInvalidateRegistrations();
  return useMutation({ mutationFn: authApi.cancelRegistration, onSuccess: invalidate });
}
