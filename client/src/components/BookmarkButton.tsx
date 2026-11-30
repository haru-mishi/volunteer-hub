import { useBookmarkStore } from "../stores/bookmarkStore";

export function BookmarkButton({ id, className = "" }: { id: number; className?: string }) {
  const active = useBookmarkStore((s) => s.ids.includes(id));
  const toggle = useBookmarkStore((s) => s.toggle);
  return (
    <button
      type="button"
      className={`btn btn-circle border-0 shadow-sm transition active:scale-90 ${
        active ? "bg-secondary text-secondary-content" : "bg-base-100/95 text-base-content/70 hover:text-secondary"
      } ${className}`}
      onClick={(e) => {
        e.preventDefault(); // card is wrapped in a Link
        toggle(id);
      }}
      aria-pressed={active}
      aria-label={active ? "เลิกสนใจ" : "สนใจกิจกรรมนี้"}
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-5" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
      </svg>
    </button>
  );
}
