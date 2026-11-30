import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-6xl font-bold text-primary">404</h1>
      <p className="py-4 text-base-content/70">ไม่พบหน้าที่คุณต้องการ</p>
      <Link to="/" className="btn btn-primary">
        กลับหน้าแรก
      </Link>
    </div>
  );
}
