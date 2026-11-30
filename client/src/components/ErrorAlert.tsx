interface Props {
  error: Error | null;
  onRetry?: () => void;
}

export function ErrorAlert({ error, onRetry }: Props) {
  return (
    <div role="alert" className="alert alert-error">
      <span>⚠️ {error?.message ?? "เกิดข้อผิดพลาด"}</span>
      {onRetry && (
        <button type="button" className="btn btn-sm" onClick={onRetry}>
          ลองใหม่
        </button>
      )}
    </div>
  );
}
