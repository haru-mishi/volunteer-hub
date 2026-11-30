import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth, useCancelRegistration, useJoinActivity, useMyRegistrations, useUpdateRegistration } from "../features/auth/hooks";
import { useUiStore } from "../stores/uiStore";
import type { Activity } from "../types/activity";

export function SeatsBar({ activity }: { activity: Activity }) {
  const taken = activity._count.registrations;
  const pct = Math.min(100, Math.round((taken / activity.capacity) * 100));
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="text-base-content/60">ผู้เข้าร่วม</span>
        <span className="font-semibold">
          {taken}/{activity.capacity} คน
        </span>
      </div>
      <progress className={`progress mt-1 w-full ${pct >= 100 ? "progress-warning" : "progress-primary"}`} value={pct} max={100} />
    </div>
  );
}

/** Join / edit note / cancel for the logged-in user. */
export function JoinPanel({ activity }: { activity: Activity }) {
  const { isLoggedIn, isLoading } = useAuth();
  const myRegs = useMyRegistrations();
  const mine = myRegs.data?.find((r) => r.activityId === activity.id);
  const join = useJoinActivity();
  const update = useUpdateRegistration();
  const cancel = useCancelRegistration();
  const showToast = useUiStore((s) => s.showToast);
  const location = useLocation();
  const [note, setNote] = useState("");
  const [editing, setEditing] = useState(false);

  const full = activity._count.registrations >= activity.capacity;
  const onError = (err: Error) => showToast("error", err.message);

  if (isLoading || (isLoggedIn && myRegs.isLoading)) return <div className="skeleton h-24 w-full" />;

  if (!isLoggedIn) {
    return (
      <Link to="/login" state={{ from: location.pathname }} className="btn btn-primary btn-block rounded-full">
        เข้าสู่ระบบเพื่อเข้าร่วม
      </Link>
    );
  }

  if (mine) {
    return (
      <div className="space-y-3 rounded-box bg-success/10 p-4">
        <p className="font-semibold text-success">✓ คุณเข้าร่วมกิจกรรมนี้แล้ว</p>
        {editing ? (
          <>
            <textarea className="textarea w-full" rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="หมายเหตุถึงผู้จัด" />
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-primary btn-sm flex-1 rounded-full"
                disabled={update.isPending}
                onClick={() =>
                  update.mutate(
                    { id: mine.id, note },
                    { onSuccess: () => (setEditing(false), showToast("success", "บันทึกหมายเหตุแล้ว")), onError },
                  )
                }
              >
                บันทึก
              </button>
              <button type="button" className="btn btn-ghost btn-sm rounded-full" onClick={() => setEditing(false)}>
                ยกเลิก
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-base-content/70">หมายเหตุ: {mine.note ?? "—"}</p>
            <div className="flex gap-2">
              <button type="button" className="btn btn-outline btn-sm flex-1 rounded-full" onClick={() => (setNote(mine.note ?? ""), setEditing(true))}>
                แก้ไขหมายเหตุ
              </button>
              <button
                type="button"
                className="btn btn-error btn-outline btn-sm flex-1 rounded-full"
                disabled={cancel.isPending}
                onClick={() => cancel.mutate(mine.id, { onSuccess: () => showToast("success", "ยกเลิกการเข้าร่วมแล้ว"), onError })}
              >
                ยกเลิกการเข้าร่วม
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  if (activity.status !== "OPEN" || full) {
    return (
      <button type="button" className="btn btn-block rounded-full" disabled>
        {full ? "ผู้เข้าร่วมเต็มแล้ว" : "ปิดรับสมัครแล้ว"}
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <textarea
        className="textarea w-full"
        rows={2}
        maxLength={300}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="หมายเหตุถึงผู้จัด (ไม่บังคับ) เช่น สะดวกช่วงเช้า"
      />
      <button
        type="button"
        className="btn btn-primary btn-block rounded-full"
        disabled={join.isPending}
        onClick={() =>
          join.mutate(
            { activityId: activity.id, note },
            { onSuccess: () => (setNote(""), showToast("success", "เข้าร่วมกิจกรรมสำเร็จ 🎉")), onError },
          )
        }
      >
        {join.isPending && <span className="loading loading-spinner loading-sm" />}
        เข้าร่วมกิจกรรม
      </button>
    </div>
  );
}
