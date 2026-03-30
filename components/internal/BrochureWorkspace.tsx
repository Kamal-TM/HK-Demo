"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import toast from "react-hot-toast";
import {
  Download,
  Eye,
  FileStack,
  PencilLine,
  RefreshCcw,
  Save,
  Search,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { Builder, Brochure, City, Property } from "@/lib/types";
import {
  downloadBrochure,
  getBrochures,
  softDeleteBrochure,
  updateBrochure,
  uploadBrochure,
} from "@/services/brochureService";
import { useAuth } from "@/app/context/AuthContext";

const BROCHURE_TYPES = [
  "Floor Plan",
  "Pricing",
  "Master Plan",
  "Brochure",
  "Inventory",
];

interface BrochureWorkspaceProps {
  cities: City[];
  builders: Builder[];
  properties: Property[];
  initialCityId?: string;
  initialBuilderId?: string;
  initialPropertyId?: string;
  heading?: string;
  description?: string;
  allowUpload?: boolean;
}

function formatBytes(size?: number | null) {
  if (!size) return "Unknown size";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileLabel(fileName: string, fileType: string) {
  const extension = fileName.split(".").pop()?.toUpperCase();
  if (extension) return extension;
  if (fileType.includes("pdf")) return "PDF";
  if (fileType.includes("image")) return "IMAGE";
  return "FILE";
}

export default function BrochureWorkspace({
  cities,
  builders,
  properties,
  initialCityId = "",
  initialBuilderId = "",
  initialPropertyId = "",
  heading = "Brochure Library",
  description = "Browse, filter, and manage brochure files mapped to the selected property hierarchy.",
  allowUpload = false,
}: BrochureWorkspaceProps) {
  const { user, profile } = useAuth();
  const [cityId, setCityId] = useState(initialCityId);
  const [builderId, setBuilderId] = useState(initialBuilderId);
  const [propertyId, setPropertyId] = useState(initialPropertyId);
  const [type, setType] = useState("");
  const [title, setTitle] = useState("");
  const [selectedType, setSelectedType] = useState(BROCHURE_TYPES[0]);
  const [file, setFile] = useState<File | null>(null);
  const [brochures, setBrochures] = useState<Brochure[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, startLoading] = useTransition();
  const [isUploading, startUploading] = useTransition();
  const [editingBrochureId, setEditingBrochureId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editType, setEditType] = useState(BROCHURE_TYPES[0]);
  const [editCityId, setEditCityId] = useState("");
  const [editBuilderId, setEditBuilderId] = useState("");
  const [editPropertyId, setEditPropertyId] = useState("");

  const filteredBuilders = useMemo(
    () => builders.filter((builder) => !cityId || builder.cityId === cityId),
    [builders, cityId],
  );

  const filteredProperties = useMemo(
    () =>
      properties.filter((property) => {
        if (cityId && property.cityId !== cityId) return false;
        if (builderId && property.builderId !== builderId) return false;
        return true;
      }),
    [properties, cityId, builderId],
  );

  const editFilteredBuilders = useMemo(
    () => builders.filter((builder) => !editCityId || builder.cityId === editCityId),
    [builders, editCityId],
  );

  const editFilteredProperties = useMemo(
    () =>
      properties.filter((property) => {
        if (editCityId && property.cityId !== editCityId) return false;
        if (editBuilderId && property.builderId !== editBuilderId) return false;
        return true;
      }),
    [properties, editBuilderId, editCityId],
  );

  const selectedCity = cities.find((city) => city.id === cityId);
  const selectedBuilder = filteredBuilders.find((builder) => builder.id === builderId);
  const selectedProperty = filteredProperties.find((property) => property.id === propertyId);
  const editSelectedCity = cities.find((city) => city.id === editCityId);
  const editSelectedBuilder = editFilteredBuilders.find((builder) => builder.id === editBuilderId);
  const editSelectedProperty = editFilteredProperties.find(
    (property) => property.id === editPropertyId,
  );

  const visibleBrochures = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) {
      return brochures;
    }

    return brochures.filter((brochure) =>
      [
        brochure.title,
        brochure.type,
        brochure.cityName,
        brochure.builderName,
        brochure.propertyName,
        brochure.fileName,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [brochures, searchTerm]);

  const brochureTypeCounts = useMemo(
    () =>
      Object.entries(
        visibleBrochures.reduce<Record<string, number>>((accumulator, brochure) => {
          accumulator[brochure.type] = (accumulator[brochure.type] || 0) + 1;
          return accumulator;
        }, {}),
      ).sort((left, right) => right[1] - left[1]),
    [visibleBrochures],
  );

  const selectedFilterSummary = [
    selectedCity?.name,
    selectedBuilder?.name,
    selectedProperty?.name,
    type || null,
  ].filter(Boolean);

  const loadBrochures = (nextFilters?: {
    cityId?: string;
    builderId?: string;
    propertyId?: string;
    type?: string;
  }) => {
    startLoading(async () => {
      try {
        const data = await getBrochures(nextFilters || { cityId, builderId, propertyId, type });
        setBrochures(data);
      } catch {
        toast.error("Unable to load brochures right now.");
      }
    });
  };

  const handleFilterChange = (next: {
    cityId?: string;
    builderId?: string;
    propertyId?: string;
    type?: string;
  }) => {
    const nextCityId = next.cityId ?? cityId;
    const nextBuilderId = next.builderId ?? builderId;
    const nextPropertyId = next.propertyId ?? propertyId;
    const nextType = next.type ?? type;

    loadBrochures({
      cityId: nextCityId,
      builderId: nextBuilderId,
      propertyId: nextPropertyId,
      type: nextType,
    });
  };

  const handleUpload = () => {
    if (!file || !user || !selectedCity || !selectedBuilder || !selectedProperty) {
      toast.error("Select the city, builder, property, and file before uploading.");
      return;
    }

    startUploading(async () => {
      try {
        await uploadBrochure({
          file,
          title: title || file.name.replace(/\.[^.]+$/, ""),
          type: selectedType,
          cityId: selectedCity.id,
          cityName: selectedCity.name,
          builderId: selectedBuilder.id,
          builderName: selectedBuilder.name,
          propertyId: selectedProperty.id,
          propertyName: selectedProperty.name,
          uploadedBy: user.id,
        });

        setFile(null);
        setTitle("");
        toast.success("Brochure uploaded successfully.");
        loadBrochures();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Upload failed. Please try again.";
        toast.error(message);
      }
    });
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Archive this brochure? It will be hidden from the active list.")) {
      return;
    }

    startLoading(async () => {
      try {
        await softDeleteBrochure(id);
        toast.success("Brochure archived.");
        if (editingBrochureId === id) {
          resetEditState();
        }
        loadBrochures();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Delete failed. Please try again.";
        toast.error(message);
      }
    });
  };

  const handleDownload = (brochure: Brochure) => {
    startLoading(async () => {
      try {
        await downloadBrochure(
          brochure.storageBucket,
          brochure.storagePath,
          brochure.fileName,
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Download failed. Please try again.";
        toast.error(message);
      }
    });
  };

  const resetEditState = () => {
    setEditingBrochureId(null);
    setEditTitle("");
    setEditType(BROCHURE_TYPES[0]);
    setEditCityId("");
    setEditBuilderId("");
    setEditPropertyId("");
  };

  const beginEdit = (brochure: Brochure) => {
    setEditingBrochureId(brochure.id);
    setEditTitle(brochure.title);
    setEditType(brochure.type);
    setEditCityId(brochure.cityId);
    setEditBuilderId(brochure.builderId);
    setEditPropertyId(brochure.propertyId);
  };

  const handleUpdate = () => {
    if (
      !editingBrochureId ||
      !editTitle.trim() ||
      !editSelectedCity ||
      !editSelectedBuilder ||
      !editSelectedProperty
    ) {
      toast.error("Select the city, builder, property, title, and type before updating.");
      return;
    }

    startLoading(async () => {
      try {
        await updateBrochure({
          id: editingBrochureId,
          title: editTitle.trim(),
          type: editType,
          cityId: editSelectedCity.id,
          cityName: editSelectedCity.name,
          builderId: editSelectedBuilder.id,
          builderName: editSelectedBuilder.name,
          propertyId: editSelectedProperty.id,
          propertyName: editSelectedProperty.name,
        });
        toast.success("Brochure updated successfully.");
        resetEditState();
        loadBrochures();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Update failed. Please try again.";
        toast.error(message);
      }
    });
  };

  const canManage = profile?.role === "admin";
  const canUpload = allowUpload && canManage;

  const clearFilters = () => {
    setCityId("");
    setBuilderId("");
    setPropertyId("");
    setType("");
    setSearchTerm("");

    loadBrochures({
      cityId: "",
      builderId: "",
      propertyId: "",
      type: "",
    });
  };

  useEffect(() => {
    startLoading(async () => {
      try {
        const data = await getBrochures({
          cityId: initialCityId,
          builderId: initialBuilderId,
          propertyId: initialPropertyId,
          type: "",
        });
        setBrochures(data);
      } catch {
        toast.error("Unable to load brochures right now.");
      }
    });
  }, [initialBuilderId, initialCityId, initialPropertyId]);

  return (
    <div className="space-y-6">
      <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-semibold text-slate-900">{heading}</h2>
          <p className="max-w-3xl text-sm leading-6 text-slate-600">{description}</p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <select
            value={cityId}
            onChange={(event) => {
              const nextCityId = event.target.value;
              setCityId(nextCityId);
              setBuilderId("");
              setPropertyId("");
              handleFilterChange({ cityId: nextCityId, builderId: "", propertyId: "" });
            }}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
          >
            <option value="">All cities</option>
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </select>

          <select
            value={builderId}
            onChange={(event) => {
              const nextBuilderId = event.target.value;
              setBuilderId(nextBuilderId);
              setPropertyId("");
              handleFilterChange({ builderId: nextBuilderId, propertyId: "" });
            }}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
          >
            <option value="">All builders</option>
            {filteredBuilders.map((builder) => (
              <option key={builder.id} value={builder.id}>
                {builder.name}
              </option>
            ))}
          </select>

          <select
            value={propertyId}
            onChange={(event) => {
              const nextPropertyId = event.target.value;
              setPropertyId(nextPropertyId);
              handleFilterChange({ propertyId: nextPropertyId });
            }}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
          >
            <option value="">All properties</option>
            {filteredProperties.map((property) => (
              <option key={property.id} value={property.id}>
                {property.name}
              </option>
            ))}
          </select>

          <select
            value={type}
            onChange={(event) => {
              const nextType = event.target.value;
              setType(nextType);
              handleFilterChange({ type: nextType });
            }}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
          >
            <option value="">All brochure types</option>
            {BROCHURE_TYPES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto]">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search brochure title, builder, property, or type"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900"
            />
          </label>

          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
            Clear filters
          </button>
        </div>
      </div>

      {canUpload && (
        <div className="rounded-[1.75rem] border border-lime-200 bg-lime-50/60 p-6 shadow-sm">
          <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1fr_auto]">
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Brochure title"
              className="rounded-2xl border border-lime-200 bg-white px-4 py-3 text-sm text-slate-900"
            />

            <select
              value={selectedType}
              onChange={(event) => setSelectedType(event.target.value)}
              className="rounded-2xl border border-lime-200 bg-white px-4 py-3 text-sm text-slate-900"
            >
              {BROCHURE_TYPES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
              className="rounded-2xl border border-lime-200 bg-white px-4 py-3 text-sm text-slate-900"
            />

            <button
              type="button"
              onClick={handleUpload}
              disabled={isUploading}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              <UploadCloud className="h-4 w-4" />
              {isUploading ? "Uploading..." : "Upload"}
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-2 text-xs uppercase tracking-[0.18em] text-slate-500">
            <p>Uploads are restricted to admins. Files are stored in Supabase Storage.</p>
            {file && <p className="text-[11px] text-slate-600">Ready to upload: {file.name}</p>}
          </div>
        </div>
      )}

      {canManage && editingBrochureId && (
        <div className="rounded-[1.75rem] border border-amber-200 bg-[linear-gradient(180deg,#fff9e7_0%,#ffffff_100%)] p-6 shadow-sm">
          <div className="flex flex-col gap-2">
            <h3 className="text-xl font-semibold text-slate-900">Update brochure</h3>
            <p className="text-sm leading-6 text-slate-600">
              Edit the brochure title, type, and mapped city, builder, or property. The file
              stays the same.
            </p>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            <input
              value={editTitle}
              onChange={(event) => setEditTitle(event.target.value)}
              placeholder="Brochure title"
              className="rounded-2xl border border-amber-200 bg-white px-4 py-3 text-sm text-slate-900"
            />

            <select
              value={editType}
              onChange={(event) => setEditType(event.target.value)}
              className="rounded-2xl border border-amber-200 bg-white px-4 py-3 text-sm text-slate-900"
            >
              {BROCHURE_TYPES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={editCityId}
              onChange={(event) => {
                const nextCityId = event.target.value;
                setEditCityId(nextCityId);
                setEditBuilderId("");
                setEditPropertyId("");
              }}
              className="rounded-2xl border border-amber-200 bg-white px-4 py-3 text-sm text-slate-900"
            >
              <option value="">Select city</option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>

            <select
              value={editBuilderId}
              onChange={(event) => {
                const nextBuilderId = event.target.value;
                setEditBuilderId(nextBuilderId);
                setEditPropertyId("");
              }}
              className="rounded-2xl border border-amber-200 bg-white px-4 py-3 text-sm text-slate-900"
            >
              <option value="">Select builder</option>
              {editFilteredBuilders.map((builder) => (
                <option key={builder.id} value={builder.id}>
                  {builder.name}
                </option>
              ))}
            </select>

            <select
              value={editPropertyId}
              onChange={(event) => setEditPropertyId(event.target.value)}
              className="rounded-2xl border border-amber-200 bg-white px-4 py-3 text-sm text-slate-900"
            >
              <option value="">Select property</option>
              {editFilteredProperties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleUpdate}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                Save changes
              </button>

              <button
                type="button"
                onClick={resetEditState}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-950"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <h3 className="text-xl font-semibold text-slate-900">Available brochures</h3>
            <p className="text-sm text-slate-500">
              {visibleBrochures.length} item{visibleBrochures.length === 1 ? "" : "s"} found
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadBrochures()}
            className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
          >
            <span className="inline-flex items-center gap-2">
              <RefreshCcw className="h-3.5 w-3.5" />
              Refresh
            </span>
          </button>
        </div>

        {visibleBrochures.length > 0 && (
          <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-[linear-gradient(180deg,#fbfcff_0%,#f8fafc_100%)] p-4">
            <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Type Snapshot
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {brochureTypeCounts.map(([brochureType, count]) => (
                    <div
                      key={brochureType}
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                        {brochureType}
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-slate-950">{count}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Active Filters
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedFilterSummary.length > 0 ? (
                    selectedFilterSummary.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-lime-300 bg-lime-100 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-lime-950"
                      >
                        {item}
                      </span>
                    ))
                  ) : (
                    <span className="rounded-full border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                      No active hierarchy filter
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 space-y-4">
          {isLoading && <p className="text-sm text-slate-500">Loading brochures...</p>}

          {!isLoading && visibleBrochures.length === 0 && (
            <div className="rounded-[1.5rem] border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
              <FileStack className="mx-auto h-10 w-10 text-slate-400" />
              <h4 className="mt-4 text-lg font-semibold text-slate-900">No brochures match this view</h4>
              <p className="mt-2 text-sm text-slate-500">
                Try clearing the hierarchy filters or upload the first brochure for this property selection.
              </p>
            </div>
          )}

          {visibleBrochures.length > 0 && (
            <div className="hidden rounded-[1.25rem] bg-slate-950 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-300 lg:grid lg:grid-cols-[2.1fr_1fr_0.8fr_0.9fr_auto] lg:gap-4">
              <span>Brochure</span>
              <span>Property Context</span>
              <span>File</span>
              <span>Created</span>
              <span className="text-right">Actions</span>
            </div>
          )}

          {visibleBrochures.map((brochure) => (
            <div
              key={brochure.id}
              className="rounded-[1.5rem] border border-slate-200 p-5 transition hover:border-slate-300 hover:shadow-md"
            >
              <div className="grid gap-5 lg:grid-cols-[2.1fr_1fr_0.8fr_0.9fr_auto] lg:items-center">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-950 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white">
                      {brochure.type}
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                      {brochure.cityName}
                    </span>
                    <span className="rounded-full bg-lime-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-lime-900">
                      {getFileLabel(brochure.fileName, brochure.fileType)}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-lg font-semibold text-slate-900">{brochure.title}</h4>
                    <p className="mt-1 text-sm text-slate-500">{brochure.fileName}</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">{brochure.propertyName}</p>
                  <p className="text-sm text-slate-600">{brochure.builderName}</p>
                  <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                    {brochure.cityName}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {formatBytes(brochure.fileSize)}
                  </p>
                  <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                    {brochure.fileType || "Unknown type"}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {brochure.createdAt.toLocaleDateString("en-IN")}
                  </p>
                  <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                    {brochure.createdAt.toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                  <a
                    href={brochure.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-900"
                  >
                    <Eye className="h-4 w-4" />
                    View
                  </a>

                  <button
                    type="button"
                    onClick={() => handleDownload(brochure)}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-900"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </button>

                  {canManage && (
                    <>
                      <button
                        type="button"
                        onClick={() => beginEdit(brochure)}
                        className="inline-flex items-center gap-2 rounded-full border border-amber-200 px-4 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-50"
                      >
                        <PencilLine className="h-4 w-4" />
                        Update
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(brochure.id)}
                        className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        Archive
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
