import { getBrochureBucket, getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  Brochure,
  BrochureFilters,
  BrochureStats,
  BrochureUpdateInput,
  BrochureUploadInput,
} from "@/lib/types";

function normalizeDate(value: unknown) {
  if (value instanceof Date) {
    return value;
  }

  
  if (typeof value === "string") {
    return new Date(value);
  }

  return new Date();
}

function normalizeBrochure(
  id: string,
  data: Record<string, unknown>,
  fileUrl: string,
) {
  return {
    id,
    title: String(data.title || "Untitled brochure"),
    cityId: String(data.cityId || ""),
    cityName: String(data.cityName || ""),
    builderId: String(data.builderId || ""),
    builderName: String(data.builderName || ""),
    propertyId: String(data.propertyId || ""),
    propertyName: String(data.propertyName || ""),
    type: String(data.type || "General"),
    fileUrl,
    storageBucket: String(data.storageBucket || getBrochureBucket()),
    storagePath: String(data.storagePath || ""),
    fileName: String(data.fileName || "brochure"),
    fileType: String(data.fileType || ""),
    fileSize:
      typeof data.fileSize === "number"
        ? data.fileSize
        : data.fileSize
          ? Number(data.fileSize)
          : null,
    uploadedBy: String(data.uploadedBy || ""),
    createdAt: normalizeDate(data.createdAt),
    isDeleted: Boolean(data.isDeleted),
    deletedAt: data.deletedAt ? normalizeDate(data.deletedAt) : null,
  } satisfies Brochure;
}

async function getSignedUrl(storageBucket: string, storagePath: string) {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.storage
    .from(storageBucket)
    .createSignedUrl(storagePath, 60 * 60);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}

export async function uploadBrochure(input: BrochureUploadInput) {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured for brochure uploads yet.");
  }

  const supabase = getSupabaseBrowserClient();
  const storageBucket = getBrochureBucket();
  const safeFileName = `${Date.now()}-${input.file.name.replace(/\s+/g, "-")}`;
  const storagePath = `${input.cityId}/${input.builderId}/${input.propertyId}/${safeFileName}`;

  const { error: uploadError } = await supabase.storage
    .from(storageBucket)
    .upload(storagePath, input.file, {
      cacheControl: "3600",
      upsert: false,
      contentType: input.file.type || "application/octet-stream",
    });

  if (uploadError) {
    throw uploadError;
  }

  const brochureData = {
    title: input.title,
    type: input.type,
    city_id: input.cityId,
    city_name: input.cityName,
    builder_id: input.builderId,
    builder_name: input.builderName,
    property_id: input.propertyId,
    property_name: input.propertyName,
    storage_bucket: storageBucket,
    storage_path: storagePath,
    file_name: input.file.name,
    file_type: input.file.type,
    file_size: input.file.size,
    uploaded_by: input.uploadedBy,
  };

  const { data: created, error: insertError } = await supabase
    .from("brochures")
    .insert(brochureData)
    .select()
    .single();

  if (insertError) {
    await supabase.storage.from(storageBucket).remove([storagePath]);
    throw insertError;
  }

  const fileUrl = await getSignedUrl(storageBucket, storagePath);

  return normalizeBrochure(created.id, {
    title: created.title,
    type: created.type,
    cityId: created.city_id,
    cityName: created.city_name,
    builderId: created.builder_id,
    builderName: created.builder_name,
    propertyId: created.property_id,
    propertyName: created.property_name,
    storageBucket: created.storage_bucket,
    storagePath: created.storage_path,
    fileName: created.file_name,
    fileType: created.file_type,
    fileSize: created.file_size,
    uploadedBy: created.uploaded_by,
    createdAt: created.created_at,
    isDeleted: created.is_deleted,
    deletedAt: created.deleted_at,
  }, fileUrl);
}

export async function getBrochures(filters: BrochureFilters = {}) {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = getSupabaseBrowserClient();

  let brochureQuery = supabase
    .from("brochures")
    .select("*")
    .eq("is_deleted", false)
    .order("created_at", { ascending: false });

  if (filters.cityId) {
    brochureQuery = brochureQuery.eq("city_id", filters.cityId);
  }

  if (filters.builderId) {
    brochureQuery = brochureQuery.eq("builder_id", filters.builderId);
  }

  if (filters.propertyId) {
    brochureQuery = brochureQuery.eq("property_id", filters.propertyId);
  }

  if (filters.type) {
    brochureQuery = brochureQuery.eq("type", filters.type);
  }

  const { data, error } = await brochureQuery;

  if (error) {
    throw error;
  }

  const rows = data || [];
  const brochures = await Promise.all(
    rows.map(async (row) => {
      const fileUrl = row.storage_path
        ? await getSignedUrl(row.storage_bucket || getBrochureBucket(), row.storage_path)
        : "";

      return normalizeBrochure(
        row.id,
        {
          title: row.title,
          type: row.type,
          cityId: row.city_id,
          cityName: row.city_name,
          builderId: row.builder_id,
          builderName: row.builder_name,
          propertyId: row.property_id,
          propertyName: row.property_name,
          storageBucket: row.storage_bucket,
          storagePath: row.storage_path,
          fileName: row.file_name,
          fileType: row.file_type,
          fileSize: row.file_size,
          uploadedBy: row.uploaded_by,
          createdAt: row.created_at,
          isDeleted: row.is_deleted,
          deletedAt: row.deleted_at,
        },
        fileUrl,
      );
    }),
  );
  return brochures;
}

export async function softDeleteBrochure(id: string) {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured for brochure deletion yet.");
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("brochures")
    .update({
      is_deleted: true,
      deleted_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("is_deleted", false)
    .select("id")
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error("Brochure archive failed. Verify that your user still has admin access.");
  }
}

export async function updateBrochure(input: BrochureUpdateInput) {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured for brochure updates yet.");
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("brochures")
    .update({
      title: input.title,
      type: input.type,
      city_id: input.cityId,
      city_name: input.cityName,
      builder_id: input.builderId,
      builder_name: input.builderName,
      property_id: input.propertyId,
      property_name: input.propertyName,
    })
    .eq("id", input.id)
    .eq("is_deleted", false)
    .select("*")
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error("Brochure update failed. Verify that your user still has admin access.");
  }

  const fileUrl = data.storage_path
    ? await getSignedUrl(data.storage_bucket || getBrochureBucket(), data.storage_path)
    : "";

  return normalizeBrochure(
    data.id,
    {
      title: data.title,
      type: data.type,
      cityId: data.city_id,
      cityName: data.city_name,
      builderId: data.builder_id,
      builderName: data.builder_name,
      propertyId: data.property_id,
      propertyName: data.property_name,
      storageBucket: data.storage_bucket,
      storagePath: data.storage_path,
      fileName: data.file_name,
      fileType: data.file_type,
      fileSize: data.file_size,
      uploadedBy: data.uploaded_by,
      createdAt: data.created_at,
      isDeleted: data.is_deleted,
      deletedAt: data.deleted_at,
    },
    fileUrl,
  );
}

export async function getBrochureStats() {
  const brochures = await getBrochures();

  const cityIds = new Set(brochures.map((item) => item.cityId));
  const builderIds = new Set(brochures.map((item) => item.builderId));
  const propertyIds = new Set(brochures.map((item) => item.propertyId));

  return {
    total: brochures.length,
    cities: cityIds.size,
    builders: builderIds.size,
    properties: propertyIds.size,
  } satisfies BrochureStats;
}

export async function downloadBrochure(
  storageBucket: string,
  storagePath: string,
  fileName: string,
) {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.storage
    .from(storageBucket)
    .download(storagePath);

  if (error) {
    throw error;
  }

  const objectUrl = window.URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 1000);
}
