import PageHero from "@/components/internal/PageHero";
import UserAccessPanel from "@/components/internal/UserAccessPanel";

export default function DashboardUsersPage() {
  return (
    <div className="mx-auto max-w-[1380px] space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <PageHero
        eyebrow="User Access"
        title="Admin-only role management"
        description="List every signed-in user and control whether they stay viewers or become admins. The first admin can be promoted directly in Supabase, and all later access changes can happen here."
        stats={[
          { label: "Roles", value: "2" },
          { label: "Default", value: "Viewer" },
          { label: "Delete Mode", value: "Soft Only" },
        ]}
      />

      <UserAccessPanel />
    </div>
  );
}
