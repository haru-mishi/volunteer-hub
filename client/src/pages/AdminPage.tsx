import { useRef, useState } from "react";
import { Link } from "react-router";
import { useActivities, useDeleteActivity } from "../features/activities/hooks";
import { useUiStore } from "../stores/uiStore";
import { useBookmarkStore } from "../stores/bookmarkStore";
import { formatThaiDate } from "../lib/format";
import type { Activity } from "../types/activity";
import { StatusBadge } from "../components/StatusBadge";
import { TableSkeleton } from "../components/Skeletons";
import { ErrorAlert } from "../components/ErrorAlert";

export function AdminPage() {
  const [search, setSearch] = useState("");
  const activities = useActivities({ search: "", categoryId: null });
  const del = useDeleteActivity();
  const showToast = useUiStore((s) => s.showToast);
  const removeBookmark = useBookmarkStore((s) => s.remove);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState<Activity | null>(null);

  const rows = activities.data?.filter((a) => a.title.toLowerCase().includes(search.toLowerCase())) ?? [];

  function askDelete(a: Activity) {
    setTarget(a);
    dialogRef.current?.showModal();
  }

  function confirmDelete() {
    if (!target) return;
    del.mutate(target.id, {
      onSuccess: () => {
        removeBookmark(target.id);
        showToast("success", `ลบ "${target.title}" แล้ว`);
        dialogRef.current?.close();
      },
      onError: (err) => showToast("error", err.message),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">จัดการกิจกรรม</h1>
        <Link to="/admin/new" className="btn btn-primary">
          + เพิ่มกิจกรรม
        </Link>
      </div>
      <input
        type="search"
        className="input w-full sm:w-80"
        placeholder="ค้นหาชื่อกิจกรรม"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {activities.isLoading && <TableSkeleton />}
      {activities.isError && <ErrorAlert error={activities.error} onRetry={() => void activities.refetch()} />}
      {activities.isSuccess && (
        <div className="overflow-x-auto rounded-box bg-base-100 shadow-sm">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>#</th>
                <th>ชื่อกิจกรรม</th>
                <th className="hidden md:table-cell">หมวดหมู่</th>
                <th className="hidden lg:table-cell">วันที่</th>
                <th className="hidden sm:table-cell">ผู้เข้าร่วม</th>
                <th>สถานะ</th>
                <th className="text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>
                    <Link to={`/activities/${a.id}`} className="link-hover font-medium">
                      {a.title}
                    </Link>
                    <div className="text-xs text-base-content/60">{a.province}</div>
                  </td>
                  <td className="hidden md:table-cell">{a.category.name}</td>
                  <td className="hidden lg:table-cell">{formatThaiDate(a.date)}</td>
                  <td className="hidden sm:table-cell">
                    {a._count.registrations}/{a.capacity}
                  </td>
                  <td>
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="space-x-1 text-right whitespace-nowrap">
                    <Link to={`/admin/${a.id}/edit`} className="btn btn-xs btn-outline">
                      แก้ไข
                    </Link>
                    <button type="button" className="btn btn-xs btn-error btn-outline" onClick={() => askDelete(a)}>
                      ลบ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="p-6 text-center text-base-content/60">ไม่พบข้อมูล</p>}
        </div>
      )}

      <dialog ref={dialogRef} className="modal">
        <div className="modal-box">
          <h3 className="text-lg font-bold">ยืนยันการลบ</h3>
          <p className="py-4">ต้องการลบกิจกรรม "{target?.title}" ใช่หรือไม่? การลบไม่สามารถย้อนกลับได้</p>
          <div className="modal-action">
            <form method="dialog">
              <button className="btn">ยกเลิก</button>
            </form>
            <button type="button" className="btn btn-error" onClick={confirmDelete} disabled={del.isPending}>
              {del.isPending && <span className="loading loading-spinner loading-sm" />}
              ลบ
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button aria-label="ปิด">close</button>
        </form>
      </dialog>
    </div>
  );
}
