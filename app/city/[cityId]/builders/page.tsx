import PageHero from "@/components/internal/PageHero";
import SelectionCard from "@/components/internal/SelectionCard";
import { getBuilders, getCityById } from "@/lib/prismic";

interface BuildersPageProps {
  params: Promise<{
    cityId: string;
  }>;
}

export default async function BuildersPage({ params }: BuildersPageProps) {
  const { cityId } = await params;
  const [city, builders] = await Promise.all([getCityById(cityId), getBuilders(cityId)]);

  if (!city) {
    return <div className="mx-auto max-w-7xl px-4 py-16 text-slate-600">City not found.</div>;
  }

  return (
    <div className="mx-auto max-w-[1380px] space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <PageHero
        eyebrow="City To Builder"
        title={`Browse builders in ${city.name}`}
        description={`We are deriving builder choices directly from the live Prismic property map for ${city.name}, which fixes the earlier listing issue and gives the team a dependable hierarchy to work from.`}
        stats={[
          { label: "City", value: city.name },
          { label: "Builders", value: `${builders.length}` },
          { label: "Properties", value: `${city.propertyCount}` },
        ]}
      />

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {builders.map((builder) => (
          <SelectionCard
            key={builder.id}
            href={`/city/${city.id}/builder/${builder.id}/properties`}
            title={builder.name}
            subtitle={`Open ${builder.propertyCount} mapped properties in ${city.name} and continue to the brochure workspace.`}
            meta={`${builder.propertyCount} properties`}
          />
        ))}
      </div>
    </div>
  );
}
