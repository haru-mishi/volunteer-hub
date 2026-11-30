import type { ReactNode } from "react";

const SIDE_IMG = "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=900&h=1200&fit=crop&q=75";

export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-4xl overflow-hidden rounded-box bg-base-100 shadow-xl md:grid-cols-2">
      <div className="relative hidden md:block">
        <img src={SIDE_IMG} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral/90 to-neutral/10" />
        <div className="absolute inset-x-0 bottom-0 p-8 text-neutral-content">
          <p className="font-display text-2xl font-bold">ร่วมกันสร้างชุมชนที่ดีกว่า</p>
          <p className="mt-2 text-sm opacity-80">อาสาสมัครหนึ่งคน สร้างความเปลี่ยนแปลงได้มากกว่าที่คิด</p>
        </div>
      </div>
      <div className="p-8 sm:p-10">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-1 mb-6 text-base-content/60">{subtitle}</p>
        {children}
        <p className="mt-6 text-center text-sm text-base-content/70">{footer}</p>
      </div>
    </div>
  );
}
