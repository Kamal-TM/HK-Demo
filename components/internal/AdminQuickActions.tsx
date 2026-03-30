"use client";

import Link from "next/link";
import { ArrowRight, FileCog, FolderOpenDot, Upload, Users } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";

export default function AdminQuickActions() {
  const { profile } = useAuth();

  const actions = [
    {
      href: "/dashboard/manage",
      title: "Manage Brochures",
      description:
        "Open the full management surface with filters, archive actions, and a clearer operational view.",
      icon: FileCog,
    },
    {
      href: "/dashboard",
      title: profile?.role === "admin" ? "Upload Flow" : "Download Flow",
      description:
        profile?.role === "admin"
          ? "Stay in the dashboard when you want a combined upload-and-review workflow for quick internal updates."
          : "Open the dashboard to browse and download brochures across the mapped hierarchy.",
      icon: Upload,
    },
    {
      href: "/",
      title: "Browse Hierarchy",
      description:
        "Step through city, builder, and property pages to validate that the Prismic mapping is surfacing correctly.",
      icon: FolderOpenDot,
    },
    ...(profile?.role === "admin"
      ? [
          {
            href: "/dashboard/users",
            title: "User Access",
            description:
              "Grant admin or viewer access for new users from the role management page.",
            icon: Users,
          },
        ]
      : []),
  ];

  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {actions.map((action) => {
        const Icon = action.icon;

        return (
          <Link
            key={action.title}
            href={action.href}
            className="group rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-lime-300">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-slate-900">{action.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{action.description}</p>
            <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
              Open
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </Link>
        );
      })}
    </section>
  );
}
