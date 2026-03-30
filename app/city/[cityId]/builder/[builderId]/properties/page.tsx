import PageHero from "@/components/internal/PageHero";
import SelectionCard from "@/components/internal/SelectionCard";
import { getBuilderById, getProperties } from "@/lib/prismic";

interface PropertiesPageProps {
  params: Promise<{
    cityId: string;
    builderId: string;
  }>;
}

export default async function PropertiesPage({ params }: PropertiesPageProps) {
  const { cityId, builderId } = await params;
  const [builder, properties] = await Promise.all([
    getBuilderById(builderId),
    getProperties(builderId, cityId),
  ]);

  if (!builder) {
    return <div className="mx-auto max-w-7xl px-4 py-16 text-slate-600">Builder not found.</div>;
  }

  return (
    <div className="mx-auto max-w-[1380px] space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <PageHero
        eyebrow="Builder To Property"
        title={`Property inventory by ${builder.name}`}
        description="These property records come from Prismic and are already aligned to their city and builder relationships, so the brochure flow now starts from actual CMS-backed entities instead of mock cards."
        stats={[
          { label: "Builder", value: builder.name },
          { label: "City", value: builder.cityName },
          { label: "Properties", value: `${properties.length}` },
        ]}
      />

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {properties.map((property) => (
          <SelectionCard
            key={property.id}
            href={`/city/${property.cityId}/builder/${property.builderId}/property/${property.id}/brochures`}
            title={property.name}
            subtitle={`${property.location} · ${property.status} · ${property.priceLabel}`}
            meta={property.unitSize}
            imageUrl={property.imageUrl}
          />
        ))}
      </div>
    </div>
  );
}
