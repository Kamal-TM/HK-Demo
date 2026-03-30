import PageHero from "@/components/internal/PageHero";
import BrochureWorkspace from "@/components/internal/BrochureWorkspace";
import { getHierarchyData } from "@/lib/prismic";

export default async function DashboardManagePage() {
  const hierarchy = await getHierarchyData();

  return (
    <div className="mx-auto max-w-[1380px] space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <PageHero
        eyebrow="Brochure Management"
        title="Dedicated brochure management workspace"
        description="This view is focused on review and operations. Use it to filter deeply across the hierarchy, search brochures quickly, download files, and archive outdated files when you are signed in as an admin."
        stats={[
          { label: "Cities", value: `${hierarchy.cities.length}` },
          { label: "Builders", value: `${hierarchy.builders.length}` },
          { label: "Properties", value: `${hierarchy.properties.length}` },
        ]}
      />

      <BrochureWorkspace
        cities={hierarchy.cities}
        builders={hierarchy.builders}
        properties={hierarchy.properties}
        allowUpload
        heading="Brochure administration"
        description="Search, filter, preview, download, upload, and archive brochure assets from a management-focused screen built for internal operations."
      />
    </div>
  );
}
