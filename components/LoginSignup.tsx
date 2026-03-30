"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, KeyRound, Mail, ShieldCheck, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../app/context/AuthContext";

export default function LoginSignup() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);

  const { configured, login, register } = useAuth();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
        toast.success("Signed in successfully.");
        router.replace("/dashboard");
      } else {
        const result = await register(email, password, displayName);

        if (result.requiresEmailConfirmation) {
          toast.success("Account created. Confirm the email in Supabase, then sign in.");
          setIsLogin(true);
        } else {
          toast.success("Account created successfully.");
          router.replace("/dashboard");
        }
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-[2.5rem] border border-[#e3ebc7] bg-[linear-gradient(135deg,#fffef5_0%,#ffffff_48%,#fbfdea_100%)] shadow-[0_30px_90px_-45px_rgba(83,111,39,0.35)] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative flex min-h-[680px] flex-col justify-between overflow-hidden bg-[#0d120d] px-8 py-8 text-white sm:px-10 lg:px-12">
          <div className="absolute inset-0">
            <Image
              src="/assets/Login.png"
              alt="HomeKonnect login visual"
              fill
              className="object-cover opacity-25"
              priority
            />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(216,236,130,0.28),_transparent_28%),linear-gradient(160deg,_rgba(9,12,9,0.92),_rgba(9,12,9,0.72))]" />
          </div>

          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-2">
                <Image src="/assets/logo.png" alt="HomeKonnect" width={38} height={38} />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-[#d8ec82]">
                  HomeKonnect Internal
                </p>
                <h1 className="text-lg font-semibold text-white">Brochure Management System</h1>
              </div>
            </Link>
          </div>

          <div className="relative space-y-8">
            <div className="inline-flex items-center rounded-xl border border-[#d8ec82]/25 bg-[#d8ec82]/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#ecf7b8]">
              White · Green · Warm Yellow
            </div>

            <div className="max-w-xl space-y-4">
              <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                Sign in to the internal brochure workspace.
              </h2>
              <p className="max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
                Supabase now handles email/password access. New users start as viewers, and
                admins can promote access from the internal user management page.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: ShieldCheck,
                  label: "Admin + Viewer",
                  text: "New users default to viewer until an admin updates the role.",
                },
                {
                  icon: Mail,
                  label: "Supabase auth",
                  text: "Email/password access with a profile-backed role model.",
                },
                {
                  icon: ArrowRight,
                  label: "Storage ready",
                  text: "Brochures are designed to live in Supabase Storage with soft delete only.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-[1.4rem] border border-white/10 bg-white/6 p-4 backdrop-blur"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#d8ec82]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-white">{item.label}</h3>
                    <p className="mt-2 text-xs leading-6 text-slate-300">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative text-xs uppercase tracking-[0.18em] text-slate-400">
            Internal access only · Chennai team workflow
          </div>
        </section>

        <section className="flex items-center px-6 py-8 sm:px-10 lg:px-14">
          <div className="w-full">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6c8031]">
                  Access Portal
                </p>
                <h3 className="mt-2 text-3xl font-semibold text-slate-950">
                  {isLogin ? "Sign in to continue" : "Create an internal account"}
                </h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
                  {isLogin
                    ? "Enter your credentials to access brochure browsing and downloads. Admins can also upload, archive, and manage user roles."
                    : "Create a team account with a valid email address. New accounts will be created with the viewer role by default."}
                </p>
              </div>

              <div className="rounded-xl border border-[#efe2a0] bg-[#fff8d9] px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#7a6614]">
                Supabase access portal
              </div>
            </div>

            <div className="mb-6 inline-flex rounded-2xl border border-[#e3ebc7] bg-[#f9fce9] p-1">
              <button
                type="button"
                onClick={() => setIsLogin(true)}
                className={`rounded-[1rem] px-4 py-2 text-sm font-semibold transition ${
                  isLogin ? "bg-[#d8ec82] text-slate-950 shadow-sm" : "text-slate-600"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setIsLogin(false)}
                className={`rounded-[1rem] px-4 py-2 text-sm font-semibold transition ${
                  !isLogin ? "bg-[#d8ec82] text-slate-950 shadow-sm" : "text-slate-600"
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && (
                <label className="block">
                  <span className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                    <UserRound className="h-4 w-4 text-[#7c9a2a]" />
                    Display name
                  </span>
                  <input
                    id="displayName"
                    type="text"
                    required={!isLogin}
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-[1.15rem] border border-[#dfe8c1] bg-white px-4 py-3.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#b8cf62] focus:ring-4 focus:ring-[#d8ec82]/25"
                  />
                </label>
              )}

              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                  <Mail className="h-4 w-4 text-[#7c9a2a]" />
                  Email address
                </span>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="team@homekonnect.com"
                  className="w-full rounded-[1.15rem] border border-[#dfe8c1] bg-white px-4 py-3.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#b8cf62] focus:ring-4 focus:ring-[#d8ec82]/25"
                />
              </label>

              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                  <KeyRound className="h-4 w-4 text-[#7c9a2a]" />
                  Password
                </span>
                <input
                  id="password"
                  type="password"
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-[1.15rem] border border-[#dfe8c1] bg-white px-4 py-3.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#b8cf62] focus:ring-4 focus:ring-[#d8ec82]/25"
                />
              </label>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[1.1rem] bg-[#d8ec82] px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-[#cfe46d] disabled:opacity-60"
                >
                  {loading ? "Processing..." : isLogin ? "Sign In" : "Create Account"}
                  <ArrowRight className="h-4 w-4" />
                </button>

                <Link
                  href="/"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-[1.1rem] border border-[#dfe8c1] bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#cddd8c] hover:text-slate-950"
                >
                  Back to dashboard
                </Link>
              </div>
            </form>

            <div className="mt-8 rounded-[1.4rem] border border-[#ece5ba] bg-[#fffcef] p-5">
              <p className="text-sm font-semibold text-slate-900">Current access state</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {configured
                  ? "Supabase auth is active. If email confirmation is enabled in Supabase, new users must confirm before signing in."
                  : "Add the Supabase environment variables and run the SQL schema before using this login screen."}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
