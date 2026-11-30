import { Link, Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../features/auth/hooks";

function Checking() {
  return (
    <div className="grid place-items-center py-24">
      <span className="loading loading-spinner loading-lg text-primary" />
    </div>
  );
}

/** Logged-in users only; otherwise redirect to /login and come back afterwards. */
export function RequireAuth() {
  const { isLoggedIn, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <Checking />;
  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

/** Admins only. Logged-in non-admins see a 403 message. */
export function RequireAdmin() {
  const { isLoggedIn, isAdmin, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <Checking />;
  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <div className="text-6xl">🔒</div>
        <h1 className="mt-4 text-2xl font-bold">ไม่มีสิทธิ์เข้าถึง (403)</h1>
        <p className="mt-2 text-base-content/60">หน้านี้สำหรับผู้ดูแลระบบเท่านั้น</p>
        <Link to="/" className="btn btn-primary mt-6 rounded-full">
          กลับหน้าแรก
        </Link>
      </div>
    );
  }
  return <Outlet />;
}
