import { Builder, City, HierarchyData, Property } from "@/lib/types";

const API_BASE = "https://homekonnectcms.prismic.io/api/v2";
const INTEGRATION_FIELDS_REF =
  "homekonnectcms~6e16b01a-1b51-4c1e-a58f-ee604fcec60e";

type PrismicRefResponse = {
  refs: Array<{
    ref: string;
    isMasterRef: boolean;
  }>;
};

type PrismicImage = {
  image_link?: {
    url?: string;
  };
};

type PrismicLinkedField = {
  id?: string;
  data?: {
    city_name?: string;
    builder_name?: string;
  };
};

type PrismicPropertyDocument = {
  id: string;
  data: {
    full_name?: string;
    location?: string;
    status?: string;
    unit_size?: string;
    currency?: string;
    price_range_minimum?: number;
    price_range_maximum?: number;
    images?: PrismicImage[];
    city?: PrismicLinkedField;
    builder_name?: PrismicLinkedField;
  };
};

type PrismicCityDocument = {
  id: string;
  data: {
    city_name?: string;
  };
};

type PrismicSearchResponse<T> = {
  results: T[];
  next_page: string | null;
};

let masterRefCache: string | null = null;
let hierarchyCache: HierarchyData | null = null;

function buildQueryParams(params: Record<string, string | number | string[]>) {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      value.forEach((item) => searchParams.append(key, item));
    } else {
      searchParams.append(key, String(value));
    }
  }

  return searchParams.toString();
}

async function getMasterRef() {
  if (masterRefCache) {
    return masterRefCache;
  }

  const response = await fetch(API_BASE, {
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch Prismic master ref: ${response.status}`);
  }

  const data = (await response.json()) as PrismicRefResponse;
  const masterRef = data.refs.find((ref) => ref.isMasterRef)?.ref;

  if (!masterRef) {
    throw new Error("Master ref not found in Prismic response");
  }

  masterRefCache = masterRef;
  return masterRef;
}

async function fetchAllDocuments<T>(
  documentType: string,
  fetchFields: string[],
  fetchLinks: string[] = [],
) {
  const ref = await getMasterRef();
  let nextPage: string | null = `${API_BASE}/documents/search?${buildQueryParams({
    q: `[[at(document.type, "${documentType}")]]`,
    pageSize: 100,
    ref,
    integrationFieldsRef: INTEGRATION_FIELDS_REF,
    fetch: fetchFields.join(","),
    fetchLinks: fetchLinks.join(","),
  })}`;

  const results: T[] = [];

  while (nextPage) {
    const response = await fetch(nextPage, {
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch ${documentType}: ${response.status}`);
    }

    const data = (await response.json()) as PrismicSearchResponse<T>;
    results.push(...data.results);
    nextPage = data.next_page;
  }

  return results;
}

function formatPriceLabel(
  min?: number,
  max?: number,
  currency?: string,
) {
  const format = (value?: number) => {
    if (!value) return "On request";
    if (value >= 10000000) return `${(value / 10000000).toFixed(1)} Cr`;
    if (value >= 100000) return `${(value / 100000).toFixed(1)} L`;
    return value.toLocaleString("en-IN");
  };

  const prefix = currency || "INR";

  if (!min && !max) {
    return "Price on request";
  }

  if (min && max && min !== max) {
    return `${prefix} ${format(min)} - ${format(max)}`;
  }

  return `${prefix} ${format(min || max)}`;
}

function normalizeHierarchy(
  cityDocs: PrismicCityDocument[],
  propertyDocs: PrismicPropertyDocument[],
): HierarchyData {
  const propertyMap = new Map<string, Property>();
  const builderMap = new Map<string, Builder>();
  const cityMap = new Map<string, City>();

  for (const cityDoc of cityDocs) {
    const cityName = cityDoc.data.city_name?.trim();

    if (!cityName) {
      continue;
    }

    cityMap.set(cityDoc.id, {
      id: cityDoc.id,
      name: cityName,
      propertyCount: 0,
      builderCount: 0,
    });
  }

  for (const propertyDoc of propertyDocs) {
    const propertyName = propertyDoc.data.full_name?.trim();
    const cityId = propertyDoc.data.city?.id;
    const cityName = propertyDoc.data.city?.data?.city_name?.trim();
    const builderId = propertyDoc.data.builder_name?.id;
    const builderName = propertyDoc.data.builder_name?.data?.builder_name?.trim();

    if (!propertyName || !cityId || !cityName || !builderId || !builderName) {
      continue;
    }

    const property: Property = {
      id: propertyDoc.id,
      name: propertyName,
      builderId,
      builderName,
      cityId,
      cityName,
      location: propertyDoc.data.location?.trim() || cityName,
      status: propertyDoc.data.status?.trim() || "Available",
      unitSize: propertyDoc.data.unit_size?.trim() || "Details on request",
      priceLabel: formatPriceLabel(
        propertyDoc.data.price_range_minimum,
        propertyDoc.data.price_range_maximum,
        propertyDoc.data.currency,
      ),
      imageUrl:
        propertyDoc.data.images?.[0]?.image_link?.url ||
        "/assets/Hero.png",
    };

    propertyMap.set(property.id, property);

    const existingBuilder = builderMap.get(builderId);
    if (existingBuilder) {
      existingBuilder.propertyCount += 1;
    } else {
      builderMap.set(builderId, {
        id: builderId,
        name: builderName,
        cityId,
        cityName,
        propertyCount: 1,
      });
    }

    const existingCity = cityMap.get(cityId);
    if (existingCity) {
      existingCity.propertyCount += 1;
    } else {
      cityMap.set(cityId, {
        id: cityId,
        name: cityName,
        propertyCount: 1,
        builderCount: 0,
      });
    }
  }

  const builderCountsByCity = new Map<string, number>();
  for (const builder of builderMap.values()) {
    builderCountsByCity.set(
      builder.cityId,
      (builderCountsByCity.get(builder.cityId) || 0) + 1,
    );
  }

  for (const city of cityMap.values()) {
    city.builderCount = builderCountsByCity.get(city.id) || 0;
  }

  return {
    cities: Array.from(cityMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
    builders: Array.from(builderMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
    properties: Array.from(propertyMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
  };
}

export async function getHierarchyData() {
  if (hierarchyCache) {
    return hierarchyCache;
  }

  const [cityDocs, propertyDocs] = await Promise.all([
    fetchAllDocuments<PrismicCityDocument>("city", ["city.city_name"]),
    fetchAllDocuments<PrismicPropertyDocument>(
      "properties",
      [
        "properties.full_name",
        "properties.location",
        "properties.status",
        "properties.unit_size",
        "properties.images",
        "properties.city",
        "properties.builder_name",
        "properties.price_range_minimum",
        "properties.price_range_maximum",
        "properties.currency",
      ],
      ["city.city_name", "builders.builder_name"],
    ),
  ]);

  hierarchyCache = normalizeHierarchy(cityDocs, propertyDocs);
  return hierarchyCache;
}

export async function getCities() {
  const hierarchy = await getHierarchyData();
  return hierarchy.cities;
}

export async function getBuilders(cityId?: string) {
  const hierarchy = await getHierarchyData();
  return cityId
    ? hierarchy.builders.filter((builder) => builder.cityId === cityId)
    : hierarchy.builders;
}

export async function getProperties(builderId?: string, cityId?: string) {
  const hierarchy = await getHierarchyData();
  return hierarchy.properties.filter((property) => {
    if (builderId && property.builderId !== builderId) {
      return false;
    }

    if (cityId && property.cityId !== cityId) {
      return false;
    }

    return true;
  });
}

export async function getCityById(cityId: string) {
  const hierarchy = await getHierarchyData();
  return hierarchy.cities.find((city) => city.id === cityId) || null;
}

export async function getBuilderById(builderId: string) {
  const hierarchy = await getHierarchyData();
  return hierarchy.builders.find((builder) => builder.id === builderId) || null;
}

export async function getPropertyById(propertyId: string) {
  const hierarchy = await getHierarchyData();
  return hierarchy.properties.find((property) => property.id === propertyId) || null;
}
