import { Link, useParams } from "react-router";
import { useActivity } from "../features/activities/hooks";
import { ApiError } from "../api/client";
import { FALLBACK_IMG, formatThaiLongDate, formatTime } from "../lib/format";
import { categoryStyle } from "../lib/categoryStyle";
import { BookmarkButton } from "../components/BookmarkButton";
import { StatusBadge } from "../components/StatusBadge";
import { DetailSkeleton } from "../components/Skeletons";
import { ErrorAlert } from "../components/ErrorAlert";
import { JoinPanel, SeatsBar } from "../components/JoinPanel";
import { ParticipantsList } from "../components/ParticipantsList";
import { useAuth } from "../features/auth/hooks";

export function ActivityDetailPage() {
  const id = Number(useParams().id);
  const { data: a, isLoading, isError, error, refetch } = useActivity(id);
  const { isAdmin } = useAuth();

  if (!Number.isInteger(id) || id <= 0) return <ErrorAlert error={new Error("รหัสกิจกรรมไม่ถูกต้อง")} />;
  if (isLoading) return <DetailSkeleton />;
  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="mx-auto max-w-lg space-y-4 py-12 text-center">
        <div className="text-6xl">🔎</div>
        <ErrorAlert error={error} onRetry={notFound ? undefined : () => void refetch()} />
        <Link to="/activities" className="btn btn-primary rounded-full">
          ← กลับไปหน้ากิจกรรม
        </Link>
      </div>
    );
  }
  if (!a) return null;

  const cat = categoryStyle(a.category.name);
  const info = [
    { icon: "📅", label: "วันที่", value: formatThaiLongDate(a.date) },
    { icon: "🕘", label: "เวลา", value: `${formatTime(a.date)} น.` },
    { icon: "📍", label: "สถานที่", value: `${a.location}, ${a.province}` },
    { icon: "👥", label: "รับอาสาสมัคร", value: `${a.capacity} คน` },
  ];

  return (
    <article className="space-y-8">
      <div className="breadcrumbs text-sm">
        <ul>
          <li>
            <Link to="/">หน้าแรก</Link>
          </li>
          <li>
            <Link to="/activities">กิจกรรม</Link>
          </li>
          <li>
            <span className="max-w-48 truncate text-base-content/60 sm:max-w-none">{a.title}</span>
          </li>
        </ul>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-box">
        <img
          src={a.imageUrl ?? FALLBACK_IMG}
          onError={(e) => (e.currentTarget.src = FALLBACK_IMG)}
          alt={a.title}
          className="h-72 w-full object-cover sm:h-[26rem]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-10">
          <div className="flex flex-wrap gap-2">
            <span className={`badge border-0 ${cat.tile}`}>
              {cat.emoji} {a.category.name}
            </span>
            <StatusBadge status={a.status} />
          </div>
          <h1 className="mt-3 max-w-3xl text-3xl leading-tight font-bold sm:text-5xl">{a.title}</h1>
          <p className="mt-2 opacity-85">โดย {a.organization.name}</p>
        </div>
        <BookmarkButton id={a.id} className="btn-lg absolute top-4 right-4" />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <section className="space-y-6 lg:col-span-2">
          <div className="rounded-box bg-base-100 p-6 sm:p-8">
            <h2 className="text-xl font-bold">รายละเอียดกิจกรรม</h2>
            <p className="mt-4 leading-loose whitespace-pre-line text-base-content/80">{a.description}</p>
          </div>
          <div className="rounded-box bg-base-100 p-6 sm:p-8">
            <h2 className="text-xl font-bold">สิ่งที่ควรเตรียม</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {["ขวดน้ำส่วนตัว", "เสื้อผ้าที่สะดวกต่อการเคลื่อนไหว", "หมวกและครีมกันแดด", "หัวใจที่พร้อมช่วยเหลือ"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="grid size-6 place-items-center rounded-full bg-success/15 text-xs text-success">✓</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          {isAdmin && <ParticipantsList activityId={a.id} />}
        </section>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-box border border-base-300/70 bg-base-100 p-6 shadow-sm">
            <ul className="space-y-4">
              {info.map((i) => (
                <li key={i.label} className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-base-200 text-lg">{i.icon}</span>
                  <div>
                    <div className="text-xs text-base-content/60">{i.label}</div>
                    <div className="font-medium">{i.value}</div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="divider my-5" />
            <SeatsBar activity={a} />
            <div className="mt-4">
              <JoinPanel activity={a} />
            </div>
            <div className="divider my-5" />
            <p className="text-sm text-base-content/60">องค์กรผู้จัด</p>
            <p className="font-semibold">{a.organization.name}</p>
            {a.organization.phone && (
              <a href={`tel:${a.organization.phone}`} className="link link-primary text-sm">
                📞 {a.organization.phone}
              </a>
            )}
            {isAdmin && (
              <Link to={`/admin/${a.id}/edit`} className="btn btn-outline btn-sm btn-block mt-4 rounded-full">
                ✏️ แก้ไขกิจกรรม
              </Link>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
