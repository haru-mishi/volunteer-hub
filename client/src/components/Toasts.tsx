import { useUiStore } from "../stores/uiStore";

export function Toasts() {
  const toasts = useUiStore((s) => s.toasts);
  if (toasts.length === 0) return null;
  return (
    <div className="toast toast-end z-50">
      {toasts.map((t) => (
        <div key={t.id} role="status" className={`alert ${t.kind === "success" ? "alert-success" : "alert-error"}`}>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
