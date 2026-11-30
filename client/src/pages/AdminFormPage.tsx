import { Link, useNavigate, useParams } from "react-router";
import { useActivity, useCreateActivity, useUpdateActivity } from "../features/activities/hooks";
import { useUiStore } from "../stores/uiStore";
import type { ActivityInput } from "../types/activity";
import { ActivityForm } from "../components/ActivityForm";
import { DetailSkeleton } from "../components/Skeletons";
import { ErrorAlert } from "../components/ErrorAlert";

/** Handles both /admin/new and /admin/:id/edit */
export function AdminFormPage() {
  const { id: idParam } = useParams();
  const id = idParam ? Number(idParam) : null;
  const navigate = useNavigate();
  const showToast = useUiStore((s) => s.showToast);

  const existing = useActivity(id ?? 0);
  const create = useCreateActivity();
  const update = useUpdateActivity();
  const mutation = id ? update : create;

  function handleSubmit(input: ActivityInput) {
    const onSuccess = () => {
      showToast("success", id ? "บันทึกการแก้ไขแล้ว" : "เพิ่มกิจกรรมแล้ว");
      navigate("/admin");
    };
    if (id) update.mutate({ id, input }, { onSuccess });
    else create.mutate(input, { onSuccess });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link to="/admin" className="btn btn-ghost btn-sm">
        ← กลับ
      </Link>
      <h1 className="text-2xl font-bold">{id ? "แก้ไขกิจกรรม" : "เพิ่มกิจกรรมใหม่"}</h1>
      {id && existing.isLoading && <DetailSkeleton />}
      {id && existing.isError && <ErrorAlert error={existing.error} onRetry={() => void existing.refetch()} />}
      {(!id || existing.data) && (
        <ActivityForm
          key={existing.data?.id ?? "new"}
          initial={existing.data}
          submitting={mutation.isPending}
          error={mutation.error}
          submitLabel={id ? "บันทึกการแก้ไข" : "เพิ่มกิจกรรม"}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
