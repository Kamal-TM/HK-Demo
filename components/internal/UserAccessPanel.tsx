"use client";

import { useEffect, useState, useTransition } from "react";
import toast from "react-hot-toast";
import { ShieldCheck, Users } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import { UserProfile, UserRole } from "@/lib/types";
import { listProfiles, updateProfileRole } from "@/services/profileService";

function AccessNotice({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[1.75rem] border border-slate-200 bg-white p-8 shadow-sm">
      <h2 className="text-2xl font-semibold text-slate-950">{title}</h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

export default function UserAccessPanel() {
  const { loading, profile } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isRefreshing, startRefresh] = useTransition();
  const [savingFor, setSavingFor] = useState<string | null>(null);

  const loadUsers = () => {
    startRefresh(async () => {
      try {
        const data = await listProfiles();
        setUsers(data);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unable to load users right now.";
        toast.error(message);
      }
    });
  };

  useEffect(() => {
    if (profile?.role === "admin") {
      loadUsers();
    }
  }, [profile?.role]);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    setSavingFor(userId);

    try {
      await updateProfileRole(userId, role);
      toast.success("User role updated.");
      loadUsers();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to update the user role.";
      toast.error(message);
    } finally {
      setSavingFor(null);
    }
  };

  if (loading) {
    return (
      <AccessNotice
        title="Loading user access"
        description="We are validating your current role and loading the access table."
      />
    );
  }

  if (profile?.role !== "admin") {
    return (
      <AccessNotice
        title="Admin access required"
        description="Only admins can open the user access page. Viewer accounts can still browse and download brochures from the main workspace."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-950">User access control</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              Every new account starts as a viewer. Use this page to promote trusted users to
              admin access. To avoid locking yourself out, your own role cannot be changed here.
            </p>
          </div>
          <button
            type="button"
            onClick={loadUsers}
            className="inline-flex items-center justify-center rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-950"
          >
            Refresh users
          </button>
        </div>
      </div>

      <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-lime-300">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-slate-950">Registered users</h3>
            <p className="text-sm text-slate-500">
              {users.length} user{users.length === 1 ? "" : "s"} found
            </p>
          </div>
        </div>

        {isRefreshing && <p className="text-sm text-slate-500">Refreshing user list...</p>}

        {!isRefreshing && users.length === 0 && (
          <div className="rounded-[1.5rem] border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
            <ShieldCheck className="mx-auto h-10 w-10 text-slate-400" />
            <h4 className="mt-4 text-lg font-semibold text-slate-900">No user profiles yet</h4>
            <p className="mt-2 text-sm text-slate-500">
              User rows appear here once accounts sign in or are created through Supabase auth.
            </p>
          </div>
        )}

        {users.length > 0 && (
          <div className="space-y-4">
            <div className="hidden rounded-[1.25rem] bg-slate-950 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-300 lg:grid lg:grid-cols-[1.3fr_1.3fr_0.7fr_0.8fr] lg:gap-4">
              <span>User</span>
              <span>Email</span>
              <span>Role</span>
              <span className="text-right">Action</span>
            </div>

            {users.map((userItem) => {
              const isCurrentUser = userItem.id === profile.id;
              const isSaving = savingFor === userItem.id;

              return (
                <div
                  key={userItem.id}
                  className="rounded-[1.5rem] border border-slate-200 p-5 transition hover:border-slate-300 hover:shadow-md"
                >
                  <div className="grid gap-5 lg:grid-cols-[1.3fr_1.3fr_0.7fr_0.8fr] lg:items-center">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{userItem.displayName}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-400">
                        Joined {userItem.createdAt.toLocaleDateString("en-IN")}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-slate-700">{userItem.email}</p>
                    </div>

                    <div>
                      <span className="inline-flex rounded-full bg-lime-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-lime-900">
                        {userItem.role}
                      </span>
                    </div>

                    <div className="flex justify-start lg:justify-end">
                      {isCurrentUser ? (
                        <span className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500">
                          Current admin
                        </span>
                      ) : (
                        <select
                          value={userItem.role}
                          onChange={(event) =>
                            void handleRoleChange(userItem.id, event.target.value as UserRole)
                          }
                          disabled={isSaving}
                          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
                        >
                          <option value="viewer">Viewer</option>
                          <option value="admin">Admin</option>
                        </select>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
