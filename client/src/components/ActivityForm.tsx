import { useState, type FormEvent, type ReactNode } from "react";
import { ApiError } from "../api/client";
import { useCategories, useOrganizations } from "../features/activities/hooks";
import { toDateTimeLocal } from "../lib/format";
import { STATUS_LABEL, type Activity, type ActivityInput, type ActivityStatus } from "../types/activity";

interface Props {
  initial?: Activity;
  submitting: boolean;
  error: Error | null;
  submitLabel: string;
  onSubmit: (input: ActivityInput) => void;
}

type FormState = Record<keyof ActivityInput, string>;

function toFormState(a?: Activity): FormState {
  return {
    title: a?.title ?? "",
    description: a?.description ?? "",
    location: a?.location ?? "",
    province: a?.province ?? "",
    date: a ? toDateTimeLocal(a.date) : "",
    capacity: a ? String(a.capacity) : "20",
    imageUrl: a?.imageUrl ?? "",
    status: a?.status ?? "OPEN",
    categoryId: a ? String(a.categoryId) : "",
    organizationId: a ? String(a.organizationId) : "",
  };
}

// Client-side check mirrors the server's zod rules for instant feedback; the server stays the authority.
function validate(f: FormState): Partial<Record<keyof ActivityInput, string>> {
  const e: Partial<Record<keyof ActivityInput, string>> = {};
  if (f.title.trim().length < 3) e.title = "ชื่อกิจกรรมอย่างน้อย 3 ตัวอักษร";
  if (f.description.trim().length < 10) e.description = "รายละเอียดอย่างน้อย 10 ตัวอักษร";
  if (f.location.trim().length < 2) e.location = "กรุณาระบุสถานที่";
  if (f.province.trim().length < 2) e.province = "กรุณาระบุจังหวัด";
  if (!f.date) e.date = "กรุณาเลือกวันเวลา";
  if (!(Number(f.capacity) > 0)) e.capacity = "จำนวนรับต้องมากกว่า 0";
  if (!f.categoryId) e.categoryId = "กรุณาเลือกหมวดหมู่";
  if (!f.organizationId) e.organizationId = "กรุณาเลือกองค์กร";
  return e;
}

export function ActivityForm({ initial, submitting, error, submitLabel, onSubmit }: Props) {
  const [form, setForm] = useState<FormState>(() => toFormState(initial));
  const [touched, setTouched] = useState(false);
  const categories = useCategories();
  const organizations = useOrganizations();

  const clientErrors = touched ? validate(form) : {};
  const serverErrors = error instanceof ApiError ? error.fieldErrors : {};
  const fieldError = (k: keyof ActivityInput): string | undefined => clientErrors[k] ?? serverErrors[k]?.[0];

  const set = (k: keyof ActivityInput) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (Object.keys(validate(form)).length > 0) return;
    onSubmit({
      ...form,
      date: new Date(form.date).toISOString(),
      capacity: Number(form.capacity),
      status: form.status as ActivityStatus,
      categoryId: Number(form.categoryId),
      organizationId: Number(form.organizationId),
    });
  }

  const field = (k: keyof ActivityInput, label: string, input: ReactNode, wide = false) => (
    <fieldset className={`fieldset ${wide ? "md:col-span-2" : ""}`}>
      <legend className="fieldset-legend">{label}</legend>
      {input}
      {fieldError(k) && <p className="text-sm text-error">{fieldError(k)}</p>}
    </fieldset>
  );
  const cls = (k: keyof ActivityInput, base: string) => `${base} w-full ${fieldError(k) ? `${base}-error` : ""}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="card bg-base-100 shadow-sm">
      <div className="card-body">
        {error && !(error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) && (
          <div role="alert" className="alert alert-error">
            ⚠️ {error.message}
          </div>
        )}
        <div className="grid gap-x-4 md:grid-cols-2">
          {field("title", "ชื่อกิจกรรม", <input className={cls("title", "input")} value={form.title} onChange={set("title")} />, true)}
          {field(
            "description",
            "รายละเอียด",
            <textarea className={cls("description", "textarea")} rows={4} value={form.description} onChange={set("description")} />,
            true,
          )}
          {field("location", "สถานที่", <input className={cls("location", "input")} value={form.location} onChange={set("location")} />)}
          {field("province", "จังหวัด", <input className={cls("province", "input")} value={form.province} onChange={set("province")} />)}
          {field(
            "date",
            "วันและเวลา",
            <input type="datetime-local" className={cls("date", "input")} value={form.date} onChange={set("date")} />,
          )}
          {field(
            "capacity",
            "จำนวนที่รับ (คน)",
            <input type="number" min={1} className={cls("capacity", "input")} value={form.capacity} onChange={set("capacity")} />,
          )}
          {field(
            "categoryId",
            "หมวดหมู่",
            <select className={cls("categoryId", "select")} value={form.categoryId} onChange={set("categoryId")} disabled={categories.isLoading}>
              <option value="">{categories.isLoading ? "กำลังโหลด..." : "-- เลือกหมวดหมู่ --"}</option>
              {categories.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>,
          )}
          {field(
            "organizationId",
            "องค์กรผู้จัด",
            <select className={cls("organizationId", "select")} value={form.organizationId} onChange={set("organizationId")} disabled={organizations.isLoading}>
              <option value="">{organizations.isLoading ? "กำลังโหลด..." : "-- เลือกองค์กร --"}</option>
              {organizations.data?.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>,
          )}
          {field(
            "status",
            "สถานะ",
            <select className={cls("status", "select")} value={form.status} onChange={set("status")}>
              {(Object.keys(STATUS_LABEL) as ActivityStatus[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>,
          )}
          {field(
            "imageUrl",
            "URL รูปภาพ (ไม่บังคับ)",
            <input type="url" className={cls("imageUrl", "input")} placeholder="https://..." value={form.imageUrl} onChange={set("imageUrl")} />,
          )}
        </div>
        <div className="card-actions mt-4 justify-end">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting && <span className="loading loading-spinner loading-sm" />}
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
