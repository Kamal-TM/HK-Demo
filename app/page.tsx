import Link from "next/link";
import { ArrowRight, Building2, FileText, MapPinned } from "lucide-react";
import PageHero from "@/components/internal/PageHero";
import SelectionCard from "@/components/internal/SelectionCard";
import { getCities } from "@/lib/prismic";

export default async function HomePage() {
  const cities = await getCities();

  return (
    <div className="mx-auto max-w-[1380px] space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <PageHero
        eyebrow="Internal Ops"
        title="Browse brochure-ready inventory by city, builder, and property"
        description="This internal workspace is aligned to the Revamp visual system and now uses authenticated Supabase access with admin and viewer roles."
        stats={[
          { label: "Cities", value: `${cities.length}` },
          {
            label: "Builders",
            value: `${cities.reduce((total, city) => total + city.builderCount, 0)}`,
          },
          {
            label: "Properties",
            value: `${cities.reduce((total, city) => total + city.propertyCount, 0)}`,
          },
        ]}
        actions={
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-[#d8ec82] px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-[#cfe46d]"
            >
              Open dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
            <div className="rounded-xl border border-[#f0e0a0] bg-[#fff8d9] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#7a6614]">
              Supabase auth and role control
            </div>
          </div>
        }
      />

      <section className="grid gap-5 md:grid-cols-3">
        {[
          {
            icon: MapPinned,
            label: "City-first discovery",
            text: "Start at the city level and progressively narrow to the right builder and property.",
          },
          {
            icon: Building2,
            label: "Prismic-backed mapping",
            text: "Builder and property options are now sourced from the real Prismic property hierarchy.",
          },
          {
            icon: FileText,
            label: "Brochure workflow",
            text: "Use the dashboard to upload, manage, download, and soft-delete brochure files from Supabase.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-[2rem] border border-[#e3ebc7] bg-[linear-gradient(180deg,#ffffff_0%,#fffef7_100%)] p-6 shadow-[0_24px_60px_-40px_rgba(83,111,39,0.28)]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f4fad8] text-[#7b9b2b]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-xl font-semibold text-slate-900">{item.label}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.text}</p>
            </div>
          );
        })}
      </section>

      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6e7f36]">
              Start With City
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">
              Browse the active city hierarchy
            </h2>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {cities.map((city) => (
            <SelectionCard
              key={city.id}
              href={`/city/${city.id}/builders`}
              title={city.name}
              subtitle={`Explore ${city.builderCount} builder groups and ${city.propertyCount} mapped properties for brochure operations in ${city.name}.`}
              meta={`${city.propertyCount} properties`}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
