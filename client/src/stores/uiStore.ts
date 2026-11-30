import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ActivityFilters } from "../types/activity";

type Theme = "volunteer" | "volunteer-dark";
type ViewMode = "grid" | "list";
type ToastKind = "success" | "error";

interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}

interface UiState {
  theme: Theme;
  viewMode: ViewMode;
  filters: ActivityFilters;
  toasts: Toast[];
  toggleTheme: () => void;
  setViewMode: (mode: ViewMode) => void;
  setFilters: (patch: Partial<ActivityFilters>) => void;
  resetFilters: () => void;
  showToast: (kind: ToastKind, message: string) => void;
}

const emptyFilters: ActivityFilters = { search: "", categoryId: null };

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      theme: "volunteer",
      viewMode: "grid",
      filters: emptyFilters,
      toasts: [],
      toggleTheme: () => set((s) => ({ theme: s.theme === "volunteer-dark" ? "volunteer" : "volunteer-dark" })),
      setViewMode: (viewMode) => set({ viewMode }),
      setFilters: (patch) => set((s) => ({ filters: { ...s.filters, ...patch } })),
      resetFilters: () => set({ filters: emptyFilters }),
      showToast: (kind, message) => {
        const id = Date.now();
        set((s) => ({ toasts: [...s.toasts, { id, kind, message }] }));
        setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3000);
      },
    }),
    // Only preferences are persisted; filters and toasts are session-only.
    {
      name: "volunteer-ui",
      partialize: (s) => ({ theme: s.theme, viewMode: s.viewMode }),
      // v1 renamed the themes; reset any old saved theme name.
      version: 1,
      migrate: (saved) => ({ viewMode: "grid" as ViewMode, ...(saved as { viewMode?: ViewMode }), theme: "volunteer" as Theme }),
    },
  ),
);

// Apply the theme before React's first paint (persist hydrates synchronously from localStorage),
// then keep <html data-theme> in sync on every toggle.
document.documentElement.dataset.theme = useUiStore.getState().theme;
useUiStore.subscribe((s) => {
  document.documentElement.dataset.theme = s.theme;
});
