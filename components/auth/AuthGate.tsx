"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";

interface AuthGateProps {
  children: ReactNode;
}

function GateMessage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-[#e3ebc7] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
      </div>
    </div>
  );
}

export default function AuthGate({ children }: AuthGateProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { configured, loading, user } = useAuth();
  const isLoginPage = pathname === "/login";

  useEffect(() => {
    if (loading || !configured) {
      return;
    }

    if (!user && !isLoginPage) {
      router.replace("/login");
      return;
    }

    if (user && isLoginPage) {
      router.replace("/dashboard");
    }
  }, [configured, isLoginPage, loading, router, user]);

  if (!configured && !isLoginPage) {
    return (
      <GateMessage
        title="Supabase configuration is required"
        description="Add the Supabase environment variables, run the SQL schema, and refresh the app to enable sign-in and brochure access."
      />
    );
  }

  if (loading) {
    return (
      <GateMessage
        title="Checking your access"
        description="We are validating the current Supabase session and loading your role."
      />
    );
  }

  if (!user && !isLoginPage) {
    return null;
  }

  if (user && isLoginPage) {
    return null;
  }

  return <>{children}</>;
}
