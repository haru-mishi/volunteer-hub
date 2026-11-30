import { Link } from "react-router";
import { useActivities } from "../features/activities/hooks";
import { useBookmarkStore } from "../stores/bookmarkStore";
import { ActivityCard } from "../components/ActivityCard";
import { CardGridSkeleton } from "../components/Skeletons";
import { ErrorAlert } from "../components/ErrorAlert";

export function BookmarksPage() {
  // Zustand holds only IDs; the activity data comes from the TanStack Query cache.
  const ids = useBookmarkStore((s) => s.ids);
  const clear = useBookmarkStore((s) => s.clear);
  const activities = useActivities({ search: "", categoryId: null });
  const saved = activities.data?.filter((a) => ids.includes(a.id)) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">กิจกรรมที่สนใจ ({saved.length})</h1>
        {ids.length > 0 && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={clear}>
            ล้างทั้งหมด
          </button>
        )}
      </div>
      {activities.isLoading && <CardGridSkeleton count={3} />}
      {activities.isError && <ErrorAlert error={activities.error} onRetry={() => void activities.refetch()} />}
      {activities.isSuccess && saved.length === 0 && (
        <div className="py-16 text-center text-base-content/60">
          <p>ยังไม่มีกิจกรรมที่สนใจ กด ♡ บนการ์ดกิจกรรมเพื่อบันทึกไว้</p>
          <Link to="/activities" className="btn btn-primary mt-4">
            ไปดูกิจกรรม
          </Link>
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {saved.map((a) => (
          <ActivityCard key={a.id} activity={a} />
        ))}
      </div>
    </div>
  );
}
