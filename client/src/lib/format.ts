export const formatThaiDate = (iso: string): string =>
  new Date(iso).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });

export const formatThaiLongDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("th-TH", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export const formatTime = (iso: string): string =>
  new Date(iso).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });

/** { day: "5", month: "ธ.ค." } for calendar-style date chips */
export const dateChip = (iso: string): { day: string; month: string } => {
  const d = new Date(iso);
  return {
    day: d.toLocaleDateString("th-TH", { day: "numeric" }),
    month: d.toLocaleDateString("th-TH", { month: "short" }),
  };
};

/** ISO string → value for <input type="datetime-local"> in the user's local time. */
export function toDateTimeLocal(iso: string): string {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export const FALLBACK_IMG = "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800&h=450&fit=crop&q=75";
