import { useDeferredValue } from "react";
import { useActivities, useCategories } from "../features/activities/hooks";
import { useUiStore } from "../stores/uiStore";
import { ActivityCard } from "../components/ActivityCard";
import { CardGridSkeleton } from "../components/Skeletons";
import { ErrorAlert } from "../components/ErrorAlert";

export function ActivitiesPage() {
  const filters = useUiStore((s) => s.filters);
  const setFilters = useUiStore((s) => s.setFilters);
  const resetFilters = useUiStore((s) => s.resetFilters);
  const viewMode = useUiStore((s) => s.viewMode);
  const setViewMode = useUiStore((s) => s.setViewMode);

  // Deferred search avoids firing a request on every keystroke.
  const search = useDeferredValue(filters.search);
  const activities = useActivities({ search, categoryId: filters.categoryId });
  const categories = useCategories();

  return (
    <div className="space-y-6">
      <div className="rounded-box bg-gradient-to-br from-primary to-primary/70 px-6 py-10 text-primary-content sm:px-10">
        <h1 className="text-3xl font-bold sm:text-4xl">ค้นหากิจกรรมอาสา</h1>
        <p className="mt-2 opacity-85">เลือกกิจกรรมที่ตรงกับความสนใจและเวลาของคุณ</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-base-content/60">
          {activities.isSuccess ? (
            <>
              พบ <span className="font-semibold text-base-content">{activities.data.length}</span> กิจกรรม
            </>
          ) : (
            "กำลังค้นหา..."
          )}
        </p>
        <div className="join">
          <button type="button" className={`btn join-item btn-sm ${viewMode === "grid" ? "btn-active" : ""}`} onClick={() => setViewMode("grid")}>
            ▦ ตาราง
          </button>
          <button type="button" className={`btn join-item btn-sm ${viewMode === "list" ? "btn-active" : ""}`} onClick={() => setViewMode("list")}>
            ☰ รายการ
          </button>
        </div>
      </div>

      <div className="z-20 sm:sticky sm:top-[4.25rem] flex flex-col gap-2 rounded-box border border-base-300/70 bg-base-100/90 p-3 shadow-sm backdrop-blur sm:flex-row">
        <label className="input w-full sm:flex-1">
          🔍
          <input
            type="search"
            placeholder="ค้นหาชื่อกิจกรรม สถานที่ หรือจังหวัด"
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
          />
        </label>
        <select
          className="select w-full sm:w-56"
          value={filters.categoryId ?? ""}
          onChange={(e) => setFilters({ categoryId: e.target.value ? Number(e.target.value) : null })}
        >
          <option value="">ทุกหมวดหมู่</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-ghost" onClick={resetFilters}>
          ล้างตัวกรอง
        </button>
      </div>

      {activities.isLoading && <CardGridSkeleton />}
      {activities.isError && <ErrorAlert error={activities.error} onRetry={() => void activities.refetch()} />}
      {activities.isSuccess && activities.data.length === 0 && (
        <div className="py-16 text-center text-base-content/60">ไม่พบกิจกรรมที่ตรงกับเงื่อนไข</div>
      )}
      {activities.isSuccess && (
        <div className={viewMode === "grid" ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-6"}>
          {activities.data.map((a) => (
            <ActivityCard key={a.id} activity={a} layout={viewMode} />
          ))}
        </div>
      )}
    </div>
  );
}
