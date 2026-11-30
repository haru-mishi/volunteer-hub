export function CardSkeleton() {
  return (
    <div className="card overflow-hidden border border-base-300/70 bg-base-100">
      <div className="skeleton aspect-[16/9] w-full rounded-none" />
      <div className="card-body gap-3 p-5">
        <div className="skeleton h-5 w-24 rounded-full" />
        <div className="skeleton h-6 w-3/4" />
        <div className="skeleton h-4 w-1/2" />
        <div className="skeleton h-4 w-full" />
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="skeleton h-80 w-full rounded-box" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div className="skeleton h-6 w-1/3" />
          <div className="skeleton h-32 w-full" />
        </div>
        <div className="skeleton h-56 w-full" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton h-12 w-full" />
      ))}
    </div>
  );
}
