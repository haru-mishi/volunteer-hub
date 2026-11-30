interface CategoryStyle {
  emoji: string;
  /** Tailwind classes for a soft tinted tile */
  tile: string;
}

const styles: Record<string, CategoryStyle> = {
  สิ่งแวดล้อม: { emoji: "🌱", tile: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200" },
  การศึกษา: { emoji: "📚", tile: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200" },
  ผู้สูงอายุ: { emoji: "🧓", tile: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200" },
  สัตว์: { emoji: "🐾", tile: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200" },
  สุขภาพ: { emoji: "❤️", tile: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200" },
  ชุมชน: { emoji: "🏘️", tile: "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200" },
};

const fallback: CategoryStyle = { emoji: "🤝", tile: "bg-base-300 text-base-content" };

export const categoryStyle = (name: string): CategoryStyle => styles[name] ?? fallback;
