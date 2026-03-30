import Image from "next/image";
import { ReactNode } from "react";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  stats?: Array<{
    label: string;
    value: string;
  }>;
  actions?: ReactNode;
}

export default function PageHero({
  eyebrow,
  title,
  description,
  stats = [],
  actions,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden rounded-[2.5rem] border border-[#dce8c3] bg-[linear-gradient(135deg,#fffef5_0%,#f6ffe9_45%,#fffdf2_100%)] text-slate-900 shadow-[0_30px_90px_-40px_rgba(83,111,39,0.35)]">
      <div className="absolute inset-0">
        <Image
          src="/assets/Hero.png"
          alt="HomeKonnect background"
          fill
          className="object-cover opacity-10"
          priority
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(179,224,90,0.38),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(255,221,102,0.22),_transparent_24%),linear-gradient(135deg,_rgba(255,255,255,0.94),_rgba(251,255,240,0.9))]" />
      </div>

      <div className="relative grid gap-8 px-6 py-10 md:px-10 md:py-14 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div className="space-y-5">
          <div className="inline-flex items-center rounded-xl border border-[#d9e8a8] bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#5f7a1f] shadow-sm">
            {eyebrow}
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="text-4xl font-semibold tracking-tight text-slate-950 md:text-5xl">
              {title}
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
              {description}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {actions}

          {stats.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[1.2rem] border border-[#e6efc9] bg-white/85 px-4 py-4 shadow-[0_20px_40px_-30px_rgba(71,97,31,0.45)] backdrop-blur"
                >
                  <div className="text-2xl font-semibold text-slate-950">{stat.value}</div>
                  <div className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
