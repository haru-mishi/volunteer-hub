import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { ApiError } from "../api/client";
import { useAuth, useRegister } from "../features/auth/hooks";
import { useUiStore } from "../stores/uiStore";
import { AuthCard } from "../components/AuthCard";
import type { RegisterInput } from "../types/auth";

export function RegisterPage() {
  const [form, setForm] = useState<RegisterInput>({ name: "", email: "", phone: "", password: "" });
  const [confirm, setConfirm] = useState("");
  const [mismatch, setMismatch] = useState(false);
  const register = useRegister();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/";
  const showToast = useUiStore((s) => s.showToast);

  if (isLoggedIn && !register.isSuccess) return <Navigate to={from} replace />;

  const fieldErrors = register.error instanceof ApiError ? register.error.fieldErrors : {};
  const set = (k: keyof RegisterInput) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.password !== confirm) {
      setMismatch(true);
      return;
    }
    setMismatch(false);
    register.mutate(form, {
      onSuccess: ({ user }) => {
        showToast("success", `สมัครสมาชิกสำเร็จ ยินดีต้อนรับ ${user.name}`);
        navigate(from, { replace: true });
      },
    });
  }

  const field = (k: keyof RegisterInput, label: string, type: string, autoComplete: string, required = true) => (
    <fieldset className="fieldset">
      <legend className="fieldset-legend">{label}</legend>
      <input
        type={type}
        className={`input w-full ${fieldErrors[k] ? "input-error" : ""}`}
        autoComplete={autoComplete}
        required={required}
        value={form[k]}
        onChange={set(k)}
      />
      {fieldErrors[k] && <p className="text-sm text-error">{fieldErrors[k]?.[0]}</p>}
    </fieldset>
  );

  return (
    <AuthCard
      title="สมัครสมาชิก"
      subtitle="สร้างบัญชีเพื่อเข้าร่วมกิจกรรมอาสา"
      footer={
        <>
          มีบัญชีแล้ว?{" "}
          <Link to="/login" state={{ from }} className="link link-primary font-medium">
            เข้าสู่ระบบ
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-1">
        {register.error && Object.keys(fieldErrors).length === 0 && (
          <div role="alert" className="alert alert-error alert-soft mb-2">
            ⚠️ {register.error.message}
          </div>
        )}
        {field("name", "ชื่อ-นามสกุล", "text", "name")}
        {field("email", "อีเมล", "email", "email")}
        {field("phone", "เบอร์โทร (ไม่บังคับ)", "tel", "tel", false)}
        {field("password", "รหัสผ่าน (อย่างน้อย 8 ตัว)", "password", "new-password")}
        <fieldset className="fieldset">
          <legend className="fieldset-legend">ยืนยันรหัสผ่าน</legend>
          <input
            type="password"
            className={`input w-full ${mismatch ? "input-error" : ""}`}
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          {mismatch && <p className="text-sm text-error">รหัสผ่านไม่ตรงกัน</p>}
        </fieldset>
        <button type="submit" className="btn btn-primary btn-block mt-4 rounded-full" disabled={register.isPending}>
          {register.isPending && <span className="loading loading-spinner loading-sm" />}
          สมัครสมาชิก
        </button>
      </form>
    </AuthCard>
  );
}
