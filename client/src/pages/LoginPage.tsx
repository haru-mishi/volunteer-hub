import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useAuth, useLogin } from "../features/auth/hooks";
import { useUiStore } from "../stores/uiStore";
import { AuthCard } from "../components/AuthCard";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/";
  const showToast = useUiStore((s) => s.showToast);

  if (isLoggedIn && !login.isSuccess) return <Navigate to={from} replace />;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    login.mutate(
      { email, password },
      {
        onSuccess: ({ user }) => {
          showToast("success", `ยินดีต้อนรับ ${user.name}`);
          navigate(from, { replace: true });
        },
      },
    );
  }

  return (
    <AuthCard
      title="เข้าสู่ระบบ"
      subtitle="เข้าสู่ระบบเพื่อเข้าร่วมกิจกรรมอาสา"
      footer={
        <>
          ยังไม่มีบัญชี?{" "}
          <Link to="/register" state={{ from }} className="link link-primary font-medium">
            สมัครสมาชิก
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        {login.error && (
          <div role="alert" className="alert alert-error alert-soft">
            ⚠️ {login.error.message}
          </div>
        )}
        <fieldset className="fieldset">
          <legend className="fieldset-legend">อีเมล</legend>
          <input type="email" className="input w-full" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </fieldset>
        <fieldset className="fieldset">
          <legend className="fieldset-legend">รหัสผ่าน</legend>
          <input type="password" className="input w-full" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </fieldset>
        <button type="submit" className="btn btn-primary btn-block rounded-full" disabled={login.isPending}>
          {login.isPending && <span className="loading loading-spinner loading-sm" />}
          เข้าสู่ระบบ
        </button>
      </form>
      <div className="mt-5 rounded-box bg-base-200 p-3 text-xs text-base-content/70">
        <p className="font-semibold">บัญชีทดลอง</p>
        <p>ผู้ดูแล: admin@volunteerhub.test / Admin1234</p>
        <p>ผู้ใช้: user@volunteerhub.test / User1234</p>
      </div>
    </AuthCard>
  );
}
