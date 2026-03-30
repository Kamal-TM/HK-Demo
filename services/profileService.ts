import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";
import { UserProfile, UserRole } from "@/lib/types";

function normalizeDate(value?: string | null) {
  return value ? new Date(value) : new Date();
}

function normalizeProfile(data: {
  id: string;
  email: string | null;
  display_name: string | null;
  role: UserRole;
  created_at?: string | null;
  updated_at?: string | null;
}) {
  return {
    id: data.id,
    email: data.email || "",
    displayName: data.display_name || data.email?.split("@")[0] || "User",
    role: data.role,
    createdAt: normalizeDate(data.created_at),
    updatedAt: normalizeDate(data.updated_at),
  } satisfies UserProfile;
}

export async function ensureProfile(user: User) {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }

  const supabase = getSupabaseBrowserClient();

  const { data: existing, error: existingError } = await supabase
    .from("profiles")
    .select("id, email, display_name, role, created_at, updated_at")
    .eq("id", user.id)
    .maybeSingle();

  if (existingError) {
    throw existingError;
  }

  if (existing) {
    return normalizeProfile(existing);
  }

  const seedProfile = {
    id: user.id,
    email: user.email || "",
    display_name: user.user_metadata?.display_name || user.email?.split("@")[0] || "User",
    role: "viewer" as const,
  };

  const { data: inserted, error: insertError } = await supabase
    .from("profiles")
    .upsert(seedProfile)
    .select("id, email, display_name, role, created_at, updated_at")
    .single();

  if (insertError) {
    throw insertError;
  }

  return normalizeProfile(inserted);
}

export async function listProfiles() {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, display_name, role, created_at, updated_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data || []).map(normalizeProfile);
}

export async function updateProfileRole(profileId: string, role: UserRole) {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({ role })
    .eq("id", profileId)
    .select("id, email, display_name, role, created_at, updated_at")
    .single();

  if (error) {
    throw error;
  }

  return normalizeProfile(data);
}
