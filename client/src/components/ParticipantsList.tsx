import { useCancelRegistration, useParticipants } from "../features/auth/hooks";
import { useUiStore } from "../stores/uiStore";
import { formatThaiDate } from "../lib/format";
import { ErrorAlert } from "./ErrorAlert";
import { TableSkeleton } from "./Skeletons";

/** Admin-only list of who joined an activity. */
export function ParticipantsList({ activityId }: { activityId: number }) {
  const participants = useParticipants(activityId, true);
  const cancel = useCancelRegistration();
  const showToast = useUiStore((s) => s.showToast);

  return (
    <div className="rounded-box bg-base-100 p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">รายชื่อผู้เข้าร่วม</h2>
        <span className="badge badge-neutral">สำหรับผู้ดูแล</span>
      </div>
      <div className="mt-4">
        {participants.isLoading && <TableSkeleton rows={3} />}
        {participants.isError && <ErrorAlert error={participants.error} onRetry={() => void participants.refetch()} />}
        {participants.isSuccess && participants.data.length === 0 && <p className="text-base-content/60">ยังไม่มีผู้เข้าร่วม</p>}
        {participants.isSuccess && participants.data.length > 0 && (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>ชื่อ</th>
                  <th className="hidden sm:table-cell">ติดต่อ</th>
                  <th>หมายเหตุ</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {participants.data.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="font-medium">{p.user.name}</div>
                      <div className="text-xs text-base-content/50">{formatThaiDate(p.createdAt)}</div>
                    </td>
                    <td className="hidden text-sm sm:table-cell">
                      <div>{p.user.email}</div>
                      <div className="text-base-content/60">{p.user.phone ?? "—"}</div>
                    </td>
                    <td className="text-sm">{p.note ?? "—"}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs text-error"
                        disabled={cancel.isPending}
                        onClick={() =>
                          cancel.mutate(p.id, {
                            onSuccess: () => showToast("success", `นำ ${p.user.name} ออกแล้ว`),
                            onError: (e) => showToast("error", e.message),
                          })
                        }
                      >
                        นำออก
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
