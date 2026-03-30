import PageHero from "@/components/internal/PageHero";
import BrochureWorkspace from "@/components/internal/BrochureWorkspace";
import {
  getBuilderById,
  getHierarchyData,
  getPropertyById,
} from "@/lib/prismic";

interface BrochuresPageProps {
  params: Promise<{
    cityId: string;
    builderId: string;
    propertyId: string;
  }>;
}

export default async function BrochuresPage({ params }: BrochuresPageProps) {
  const { cityId, builderId, propertyId } = await params;
  const [hierarchy, builder, property] = await Promise.all([
    getHierarchyData(),
    getBuilderById(builderId),
    getPropertyById(propertyId),
  ]);

  if (!builder || !property) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-slate-600">
        Property hierarchy not found.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1380px] space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <PageHero
        eyebrow="Property Brochures"
        title={`Brochure workspace for ${property.name}`}
        description="This page is where brochure operations now converge: property context from Prismic on top, brochure listing and admin upload actions below, with login intentionally paused while we finish the interface rebuild."
        stats={[
          { label: "City", value: property.cityName },
          { label: "Builder", value: builder.name },
          { label: "Property", value: property.unitSize },
        ]}
      />

      <BrochureWorkspace
        cities={hierarchy.cities}
        builders={hierarchy.builders}
        properties={hierarchy.properties}
        initialCityId={cityId}
        initialBuilderId={builderId}
        initialPropertyId={propertyId}
        allowUpload
        heading={`Brochures for ${property.name}`}
        description={`${property.location} · ${property.status} · ${property.priceLabel}`}
      />
    </div>
  );
}
