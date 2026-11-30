import type { ReactNode } from "react";
import { Link } from "react-router";
import { useActivities, useCategories, useOrganizations } from "../features/activities/hooks";
import { useUiStore } from "../stores/uiStore";
import { categoryStyle } from "../lib/categoryStyle";
import { ActivityCard } from "../components/ActivityCard";
import { CardGridSkeleton } from "../components/Skeletons";
import { ErrorAlert } from "../components/ErrorAlert";

const HERO_IMG = "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=1600&h=900&fit=crop&q=80";

const steps = [
  { icon: "🔍", title: "ค้นหากิจกรรม", text: "เลือกตามหมวดหมู่ จังหวัด หรือวันที่สะดวก" },
  { icon: "♥", title: "บันทึกที่สนใจ", text: "กดหัวใจเก็บไว้ดูภายหลัง ไม่ต้องสมัครสมาชิก" },
  { icon: "🤝", title: "ไปร่วมกิจกรรม", text: "ติดต่อองค์กรผู้จัด แล้วออกไปสร้างการเปลี่ยนแปลง" },
];

export function HomePage() {
  const activities = useActivities({ search: "", categoryId: null });
  const categories = useCategories();
  const organizations = useOrganizations();
  const setFilters = useUiStore((s) => s.setFilters);
  // Soonest open activity from each category, so the showcase is varied.
  const upcoming = [
    ...new Map(activities.data?.filter((a) => a.status === "OPEN").reverse().map((a) => [a.categoryId, a])).values(),
  ]
    .sort((x, y) => x.date.localeCompare(y.date))
    .slice(0, 6);
  const totalSeats = activities.data?.reduce((sum, a) => sum + a.capacity, 0);

  const stats = [
    { label: "กิจกรรม", value: activities.data?.length },
    { label: "องค์กร", value: organizations.data?.length },
    { label: "ที่นั่งอาสา", value: totalSeats },
  ];

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="relative -mt-2 overflow-hidden rounded-box">
        <img src={HERO_IMG} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-neutral/95 via-neutral/75 to-neutral/20" />
        <div className="relative px-6 py-16 text-neutral-content sm:px-12 sm:py-24">
          <span className="badge border-0 bg-accent font-medium text-accent-content">✨ แพลตฟอร์มจิตอาสาเพื่อชุมชน</span>
          <h1 className="mt-5 max-w-xl text-4xl leading-tight font-bold sm:text-6xl">
            เวลาของคุณ
            <br />
            <span className="text-accent">เปลี่ยนชุมชน</span>ได้
          </h1>
          <p className="mt-5 max-w-lg text-lg opacity-85">
            ค้นหากิจกรรมอาสาใกล้บ้าน ตั้งแต่ปลูกป่า สอนหนังสือ ดูแลผู้สูงอายุ ไปจนถึงช่วยเหลือสัตว์จร
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/activities" className="btn btn-primary btn-lg rounded-full px-8">
              ค้นหากิจกรรม →
            </Link>
            <Link to="/bookmarks" className="btn btn-lg btn-ghost rounded-full border-white/30 text-white hover:bg-white/10">
              ♥ ที่สนใจไว้
            </Link>
          </div>
          <div className="mt-12 flex flex-wrap gap-8 sm:gap-12">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="font-display text-3xl font-bold sm:text-4xl">
                  {s.value === undefined ? <span className="loading loading-dots loading-md" /> : s.value.toLocaleString("th-TH")}
                </div>
                <div className="text-sm opacity-75">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section>
        <SectionHeader title="เลือกตามความสนใจ" subtitle="กิจกรรมหลากหลายหมวด เลือกสิ่งที่ใช่สำหรับคุณ" />
        {categories.isError ? (
          <ErrorAlert error={categories.error} onRetry={() => void categories.refetch()} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.isLoading
              ? Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton h-32 rounded-box" />)
              : categories.data?.map((c) => {
                  const s = categoryStyle(c.name);
                  return (
                    <Link
                      key={c.id}
                      to="/activities"
                      onClick={() => setFilters({ categoryId: c.id, search: "" })}
                      className={`group flex flex-col items-center gap-2 rounded-box p-5 text-center transition hover:-translate-y-1 hover:shadow-lg ${s.tile}`}
                    >
                      <span className="text-4xl transition group-hover:scale-110">{s.emoji}</span>
                      <span className="font-display font-semibold">{c.name}</span>
                      <span className="text-xs opacity-75">{c._count?.activities ?? 0} กิจกรรม</span>
                    </Link>
                  );
                })}
          </div>
        )}
      </section>

      {/* Upcoming */}
      <section>
        <SectionHeader
          title="กิจกรรมที่เปิดรับสมัคร"
          subtitle="อย่าพลาดโอกาสร่วมเป็นส่วนหนึ่งของการเปลี่ยนแปลง"
          action={
            <Link to="/activities" className="btn btn-ghost btn-sm text-primary">
              ดูทั้งหมด →
            </Link>
          }
        />
        {activities.isLoading && <CardGridSkeleton count={3} />}
        {activities.isError && <ErrorAlert error={activities.error} onRetry={() => void activities.refetch()} />}
        {activities.isSuccess && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((a) => (
              <ActivityCard key={a.id} activity={a} />
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="rounded-box bg-base-100 p-8 sm:p-12">
        <SectionHeader title="เริ่มต้นง่าย ๆ ใน 3 ขั้นตอน" center />
        <div className="grid gap-8 sm:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="text-center">
              <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-primary/10 text-3xl text-primary">{s.icon}</div>
              <p className="mt-4 text-sm font-semibold text-primary">ขั้นที่ {i + 1}</p>
              <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-base-content/60">{s.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
  action,
  center = false,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  center?: boolean;
}) {
  return (
    <div className={`mb-6 flex flex-wrap items-end gap-2 ${center ? "justify-center text-center" : "justify-between"}`}>
      <div>
        <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-base-content/60">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
