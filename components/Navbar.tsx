"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileCog, LayoutDashboard, LogOut, MapPinned, ShieldCheck, Users } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";

const coreLinks = [
  { href: "/", label: "Browse", icon: MapPinned },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/manage", label: "Manage", icon: FileCog },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, logout, profile, user } = useAuth();

  const links =
    profile?.role === "admin"
      ? [...coreLinks, { href: "/dashboard/users", label: "Users", icon: Users }]
      : coreLinks;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0f0a]/94 text-white backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="rounded-xl border border-white/10 bg-white/5 p-2 shadow-sm">
            <Image
              src="/assets/logo.png"
              alt="HomeKonnect"
              width={36}
              height={36}
              className="h-9 w-auto"
              priority
            />
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.22em] text-[#d6ee88]">
              HomeKonnect Internal
            </div>
            <div className="text-base font-semibold text-white">
              Brochure Management System
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {links.map((link) => {
            const Icon = link.icon;
            const active =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(`${link.href}/`));

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#d8ec82] text-slate-950"
                    : "text-slate-300 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {!loading && user && (
            <div className="hidden rounded-xl border border-[#f1de92]/35 bg-[#f8d94a]/12 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#f3df83] sm:block">
              {profile?.role === "admin" ? "Admin Access" : "Viewer Access"}
            </div>
          )}
          <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-right shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-[#d8ec82]" />
              {profile?.displayName || user?.email || "Guest"}
            </div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
              {profile?.role || (user ? "loading role" : "signed out")}
            </div>
          </div>
          {user ? (
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.replace("/login");
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
