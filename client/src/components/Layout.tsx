import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { useAuth, useLogout } from "../features/auth/hooks";
import { useUiStore } from "../stores/uiStore";
import { useBookmarkStore } from "../stores/bookmarkStore";
import { Toasts } from "./Toasts";

const allLinks = [
  { to: "/", label: "หน้าแรก", end: true, adminOnly: false },
  { to: "/activities", label: "ค้นหากิจกรรม", end: false, adminOnly: false },
  { to: "/bookmarks", label: "ที่สนใจ", end: false, adminOnly: false },
  { to: "/admin", label: "จัดการระบบ", end: false, adminOnly: true },
];

export function Layout() {
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const showToast = useUiStore((s) => s.showToast);
  const bookmarkCount = useBookmarkStore((s) => s.ids.length);
  const { pathname } = useLocation();
  const { user, isAdmin } = useAuth();
  const logout = useLogout();
  const navigate = useNavigate();
  const links = allLinks.filter((l) => !l.adminOnly || isAdmin);

  // Logout in two steps: go home first, then clear the session once we're there.
  // Clearing it while still on a protected page would make that page's guard redirect to /login.
  const [loggingOut, setLoggingOut] = useState(false);
  function handleLogout() {
    setLoggingOut(true);
    void navigate("/");
  }
  useEffect(() => {
    if (!loggingOut || pathname !== "/") return;
    logout();
    showToast("success", "ออกจากระบบแล้ว");
    setLoggingOut(false);
  }, [loggingOut, pathname, logout, showToast]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const navItems = links.map((l) => (
    <li key={l.to}>
      <NavLink
        to={l.to}
        end={l.end}
        className={({ isActive }) =>
          `rounded-full px-4 font-medium ${isActive ? "bg-primary/10 text-primary" : "text-base-content/70"}`
        }
      >
        {l.label}
        {l.to === "/bookmarks" && bookmarkCount > 0 && (
          <span className="badge badge-sm badge-secondary">{bookmarkCount}</span>
        )}
      </NavLink>
    </li>
  ));

  return (
    <div className="flex min-h-screen flex-col bg-base-200">
      <header className="sticky top-0 z-30 border-b border-base-300/60 bg-base-100/80 backdrop-blur-md">
        <div className="navbar mx-auto max-w-6xl px-4">
          <div className="navbar-start gap-1">
            <div className="dropdown">
              <button type="button" tabIndex={0} className="btn btn-ghost btn-circle lg:hidden" aria-label="เปิดเมนู">
                <svg xmlns="http://www.w3.org/2000/svg" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <ul tabIndex={0} className="menu dropdown-content z-40 mt-3 w-56 gap-1 rounded-box bg-base-100 p-2 shadow-lg">
                {navItems}
              </ul>
            </div>
            <Link to="/" className="flex items-center gap-2 text-xl font-bold">
              <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary text-lg shadow-sm">
                🤝
              </span>
              <span className="font-display">
                Volunteer<span className="text-primary">Hub</span>
              </span>
            </Link>
          </div>
          <nav className="navbar-center hidden lg:flex">
            <ul className="menu menu-horizontal gap-1">{navItems}</ul>
          </nav>
          <div className="navbar-end gap-2">
            <button type="button" className="btn btn-ghost btn-circle" onClick={toggleTheme} aria-label="สลับธีม">
              {theme === "volunteer-dark" ? "☀️" : "🌙"}
            </button>
            {user ? (
              <div className="dropdown dropdown-end">
                <button type="button" tabIndex={0} className="btn btn-ghost gap-2 rounded-full px-2" aria-label="เมนูบัญชี">
                  <span className="avatar avatar-placeholder">
                    <span className="w-8 rounded-full bg-gradient-to-br from-primary to-secondary text-sm text-primary-content">
                      {user.name.charAt(0)}
                    </span>
                  </span>
                  <span className="hidden max-w-28 truncate sm:inline">{user.name}</span>
                </button>
                <ul tabIndex={0} className="menu dropdown-content z-40 mt-3 w-60 rounded-box bg-base-100 p-2 shadow-lg">
                  <li className="menu-title">
                    <span className="truncate">{user.email}</span>
                    <span className={`badge badge-sm mt-1 ${isAdmin ? "badge-secondary" : "badge-primary badge-soft"}`}>
                      {isAdmin ? "ผู้ดูแลระบบ" : "สมาชิก"}
                    </span>
                  </li>
                  <li>
                    <Link to="/profile">👤 โปรไฟล์และกิจกรรมของฉัน</Link>
                  </li>
                  {isAdmin && (
                    <li>
                      <Link to="/admin">🛠️ จัดการระบบ</Link>
                    </li>
                  )}
                  <li>
                    <button type="button" className="text-error" onClick={handleLogout}>
                      ↩ ออกจากระบบ
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm rounded-full">
                  เข้าสู่ระบบ
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm hidden rounded-full sm:inline-flex">
                  สมัครสมาชิก
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-base-300 bg-base-100">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3">
          <div>
            <p className="font-display text-lg font-bold">
              Volunteer<span className="text-primary">Hub</span>
            </p>
            <p className="mt-2 text-sm text-base-content/60">เชื่อมคนใจดีกับกิจกรรมเพื่อสังคมและชุมชนทั่วประเทศไทย</p>
          </div>
          <div>
            <p className="font-semibold">เมนู</p>
            <ul className="mt-2 space-y-1 text-sm text-base-content/70">
              {links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="link-hover">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold">ติดต่อเรา</p>
            <p className="mt-2 text-sm text-base-content/70">โครงงาน Final Project · Modern Decoupled SPA</p>
          </div>
        </div>
      </footer>
      <Toasts />
    </div>
  );
}
