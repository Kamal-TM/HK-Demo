import PageHero from "@/components/internal/PageHero";
import AdminQuickActions from "@/components/internal/AdminQuickActions";
import BrochureWorkspace from "@/components/internal/BrochureWorkspace";
import { getHierarchyData } from "@/lib/prismic";

export default async function DashboardPage() {
  const hierarchy = await getHierarchyData();

  return (
    <div className="mx-auto max-w-[1380px] space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <PageHero
        eyebrow="Brochure Dashboard"
        title="Manage brochure browsing, uploads, and archive actions from one place"
        description="This dashboard combines the upload flow and management view into one internal workspace. Viewers can browse and download, while admins can also upload, archive, and manage user access."
        stats={[
          { label: "Cities", value: `${hierarchy.cities.length}` },
          { label: "Builders", value: `${hierarchy.builders.length}` },
          { label: "Properties", value: `${hierarchy.properties.length}` },
        ]}
      />

      <AdminQuickActions />

      <BrochureWorkspace
        cities={hierarchy.cities}
        builders={hierarchy.builders}
        properties={hierarchy.properties}
        allowUpload
        heading="Brochure control room"
        description="Use this combined workspace for quick uploads, downloads, and operational review. Admin-only actions stay gated by role."
      />
    </div>
  );
}
