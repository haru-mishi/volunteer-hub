import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { ApiError } from "../api/client";
import { useAuth, useCancelRegistration, useMyRegistrations, useUpdateProfile, useUpdateRegistration } from "../features/auth/hooks";
import { useUiStore } from "../stores/uiStore";
import { dateChip, formatThaiDate, FALLBACK_IMG } from "../lib/format";
import type { MyRegistration, User } from "../types/auth";
import { ErrorAlert } from "../components/ErrorAlert";
import { TableSkeleton } from "../components/Skeletons";

export function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null; // RequireAuth guarantees a user
  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-6">
        <ProfileForm key={user.id} user={user} />
        <PasswordForm />
      </div>
      <div className="lg:col-span-2">
        <MyRegistrations />
      </div>
    </div>
  );
}

function ProfileForm({ user }: { user: User }) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const update = useUpdateProfile();
  const showToast = useUiStore((s) => s.showToast);
  const errors = update.error instanceof ApiError ? update.error.fieldErrors : {};

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    update.mutate({ name, phone }, { onSuccess: () => showToast("success", "บันทึกโปรไฟล์แล้ว") });
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-box bg-base-100 p-6">
      <div className="flex items-center gap-4">
        <div className="avatar avatar-placeholder">
          <div className="w-16 rounded-full bg-gradient-to-br from-primary to-secondary text-2xl text-primary-content">
            <span>{user.name.charAt(0)}</span>
          </div>
        </div>
        <div>
          <p className="font-display text-xl font-bold">{user.name}</p>
          <p className="text-sm text-base-content/60">{user.email}</p>
          <span className={`badge badge-sm mt-1 ${user.role === "ADMIN" ? "badge-secondary" : "badge-primary badge-soft"}`}>
            {user.role === "ADMIN" ? "ผู้ดูแลระบบ" : "สมาชิก"}
          </span>
        </div>
      </div>
      <div className="divider" />
      <h2 className="text-lg font-bold">แก้ไขโปรไฟล์</h2>
      <fieldset className="fieldset">
        <legend className="fieldset-legend">ชื่อ-นามสกุล</legend>
        <input className={`input w-full ${errors.name ? "input-error" : ""}`} value={name} onChange={(e) => setName(e.target.value)} />
        {errors.name && <p className="text-sm text-error">{errors.name[0]}</p>}
      </fieldset>
      <fieldset className="fieldset">
        <legend className="fieldset-legend">เบอร์โทร</legend>
        <input type="tel" className={`input w-full ${errors.phone ? "input-error" : ""}`} value={phone} onChange={(e) => setPhone(e.target.value)} />
        {errors.phone && <p className="text-sm text-error">{errors.phone[0]}</p>}
      </fieldset>
      <button type="submit" className="btn btn-primary btn-block mt-3 rounded-full" disabled={update.isPending}>
        {update.isPending && <span className="loading loading-spinner loading-sm" />}
        บันทึก
      </button>
    </form>
  );
}

function PasswordForm() {
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const update = useUpdateProfile();
  const showToast = useUiStore((s) => s.showToast);
  const errors = update.error instanceof ApiError ? update.error.fieldErrors : {};

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    update.mutate(
      { currentPassword, newPassword },
      { onSuccess: () => (setCurrent(""), setNew(""), showToast("success", "เปลี่ยนรหัสผ่านแล้ว")) },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-box bg-base-100 p-6">
      <h2 className="text-lg font-bold">เปลี่ยนรหัสผ่าน</h2>
      {update.error && Object.keys(errors).length === 0 && <p className="mt-2 text-sm text-error">{update.error.message}</p>}
      <fieldset className="fieldset">
        <legend className="fieldset-legend">รหัสผ่านปัจจุบัน</legend>
        <input type="password" autoComplete="current-password" className="input w-full" required value={currentPassword} onChange={(e) => setCurrent(e.target.value)} />
        {errors.currentPassword && <p className="text-sm text-error">{errors.currentPassword[0]}</p>}
      </fieldset>
      <fieldset className="fieldset">
        <legend className="fieldset-legend">รหัสผ่านใหม่ (อย่างน้อย 8 ตัว)</legend>
        <input type="password" autoComplete="new-password" className="input w-full" required value={newPassword} onChange={(e) => setNew(e.target.value)} />
        {errors.newPassword && <p className="text-sm text-error">{errors.newPassword[0]}</p>}
      </fieldset>
      <button type="submit" className="btn btn-outline btn-block mt-3 rounded-full" disabled={update.isPending}>
        เปลี่ยนรหัสผ่าน
      </button>
    </form>
  );
}

function MyRegistrations() {
  const regs = useMyRegistrations();
  return (
    <section className="rounded-box bg-base-100 p-6">
      <h2 className="text-xl font-bold">กิจกรรมที่ฉันเข้าร่วม {regs.data && <span className="text-base-content/50">({regs.data.length})</span>}</h2>
      <div className="mt-4 space-y-3">
        {regs.isLoading && <TableSkeleton rows={4} />}
        {regs.isError && <ErrorAlert error={regs.error} onRetry={() => void regs.refetch()} />}
        {regs.isSuccess && regs.data.length === 0 && (
          <div className="py-10 text-center text-base-content/60">
            <p>ยังไม่ได้เข้าร่วมกิจกรรมใด</p>
            <Link to="/activities" className="btn btn-primary btn-sm mt-3 rounded-full">
              ค้นหากิจกรรม
            </Link>
          </div>
        )}
        {regs.data?.map((r) => <RegistrationRow key={r.id} reg={r} />)}
      </div>
    </section>
  );
}

function RegistrationRow({ reg }: { reg: MyRegistration }) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(reg.note ?? "");
  const update = useUpdateRegistration();
  const cancel = useCancelRegistration();
  const showToast = useUiStore((s) => s.showToast);
  const chip = dateChip(reg.activity.date);
  const onError = (e: Error) => showToast("error", e.message);

  return (
    <div className="flex flex-col gap-4 rounded-box border border-base-300/70 p-4 sm:flex-row">
      <Link to={`/activities/${reg.activityId}`} className="relative shrink-0">
        <img src={reg.activity.imageUrl ?? FALLBACK_IMG} alt="" className="h-28 w-full rounded-xl object-cover sm:w-40" />
        <div className="absolute top-2 left-2 rounded-lg bg-base-100/95 px-2 py-1 text-center text-xs leading-tight">
          <div className="font-bold text-primary">{chip.day}</div>
          <div>{chip.month}</div>
        </div>
      </Link>
      <div className="min-w-0 flex-1 space-y-2">
        <Link to={`/activities/${reg.activityId}`} className="font-display font-semibold hover:text-primary">
          {reg.activity.title}
        </Link>
        <p className="text-sm text-base-content/60">
          📍 {reg.activity.location} · {formatThaiDate(reg.activity.date)}
        </p>
        {editing ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <input className="input input-sm flex-1" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="หมายเหตุถึงผู้จัด" />
            <button
              type="button"
              className="btn btn-primary btn-sm rounded-full"
              disabled={update.isPending}
              onClick={() => update.mutate({ id: reg.id, note }, { onSuccess: () => (setEditing(false), showToast("success", "บันทึกแล้ว")), onError })}
            >
              บันทึก
            </button>
            <button type="button" className="btn btn-ghost btn-sm rounded-full" onClick={() => setEditing(false)}>
              ยกเลิก
            </button>
          </div>
        ) : (
          <p className="text-sm">หมายเหตุ: {reg.note ?? <span className="text-base-content/40">—</span>}</p>
        )}
      </div>
      {!editing && (
        <div className="flex shrink-0 gap-2 sm:flex-col">
          <button type="button" className="btn btn-outline btn-sm rounded-full" onClick={() => (setNote(reg.note ?? ""), setEditing(true))}>
            แก้ไข
          </button>
          <button
            type="button"
            className="btn btn-error btn-outline btn-sm rounded-full"
            disabled={cancel.isPending}
            onClick={() => cancel.mutate(reg.id, { onSuccess: () => showToast("success", "ยกเลิกการเข้าร่วมแล้ว"), onError })}
          >
            ยกเลิก
          </button>
        </div>
      )}
    </div>
  );
}
