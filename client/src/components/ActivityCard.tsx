import { Link } from "react-router";
import type { Activity } from "../types/activity";
import { dateChip, FALLBACK_IMG, formatTime } from "../lib/format";
import { categoryStyle } from "../lib/categoryStyle";
import { BookmarkButton } from "./BookmarkButton";
import { StatusBadge } from "./StatusBadge";

export function ActivityCard({ activity, layout = "grid" }: { activity: Activity; layout?: "grid" | "list" }) {
  const isList = layout === "list";
  const chip = dateChip(activity.date);
  const cat = categoryStyle(activity.category.name);

  return (
    <Link
      to={`/activities/${activity.id}`}
      className={`group card overflow-hidden border border-base-300/70 bg-base-100 transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
        isList ? "sm:card-side" : ""
      }`}
    >
      <figure className={`relative overflow-hidden ${isList ? "sm:w-64 sm:shrink-0" : "aspect-[16/9]"}`}>
        <img
          src={activity.imageUrl ?? FALLBACK_IMG}
          onError={(e) => (e.currentTarget.src = FALLBACK_IMG)}
          alt={activity.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 rounded-xl bg-base-100/95 px-3 py-1.5 text-center shadow-sm">
          <div className="font-display text-lg leading-none font-bold text-primary">{chip.day}</div>
          <div className="text-xs text-base-content/70">{chip.month}</div>
        </div>
        <BookmarkButton id={activity.id} className="absolute top-3 right-3" />
      </figure>
      <div className="card-body gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`badge border-0 ${cat.tile}`}>
            {cat.emoji} {activity.category.name}
          </span>
          <StatusBadge status={activity.status} />
        </div>
        <h2 className="card-title line-clamp-2 text-lg leading-snug transition group-hover:text-primary">
          {activity.title}
        </h2>
        <div className="space-y-1 text-sm text-base-content/65">
          <p className="line-clamp-1">📍 {activity.location} · {activity.province}</p>
          <p>🕘 {formatTime(activity.date)} น.</p>
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-base-300/70 pt-3 text-sm">
          <span className="line-clamp-1 text-base-content/60">{activity.organization.name}</span>
          <span className="shrink-0 font-semibold text-primary">
            👥 {activity._count.registrations}/{activity.capacity}
          </span>
        </div>
      </div>
    </Link>
  );
}
