import { useRouteError } from "react-router";

/** Shown instead of a blank screen if a page throws during render. */
export function RouteErrorPage() {
  const error = useRouteError();
  const message = error instanceof Error ? error.message : "เกิดข้อผิดพลาดที่ไม่คาดคิด";
  return (
    <div className="grid min-h-screen place-items-center bg-base-200 p-6 text-center">
      <div className="max-w-md space-y-4">
        <div className="text-6xl">😵</div>
        <h1 className="text-2xl font-bold">ขออภัย เกิดข้อผิดพลาด</h1>
        <p className="text-base-content/60">{message}</p>
        <a href={import.meta.env.BASE_URL} className="btn btn-primary rounded-full">
          กลับหน้าแรก
        </a>
      </div>
    </div>
  );
}
