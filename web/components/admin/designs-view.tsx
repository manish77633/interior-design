"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy as CopyIcon,
  ExternalLink,
  Eye,
  Film,
  Image as ImageIcon,
  IndianRupee,
  Layers,
  LayoutGrid,
  List,
  Loader2,
  Maximize2,
  Pencil,
  Plus,
  Save,
  Search,
  Sparkles,
  Star,
  Tag,
  Trash2,
  UploadCloud,
  Wand2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  adminRequest,
  errorMessage,
  formatINR,
  jsonBody,
  resolveAdminMedia,
  slugify,
  uploadAdminImage,
  type AdminCategory,
  type AdminProject,
} from "./types";
import {
  AdminButton,
  CopyButton,
  EmptyState,
  ImageLightbox,
  MediaUploader,
  SkeletonGrid,
  StatusBadge,
  ToggleSwitch,
  adminInputClass,
  adminLabelClass,
} from "./ui-primitives";

type SpecEntry = { id: string; key: string; value: string };
type GalleryDraft = {
  tempId: string;
  id?: string;
  imageUrl: string;
  alt: string;
};

const SPEC_PRESETS: { key: string; placeholder: string }[] = [
  { key: "Material", placeholder: "WPC / Heavy-duty PVC Louver Panel" },
  { key: "Shown finish", placeholder: "Warm Natural Oak Matte" },
  { key: "Thickness", placeholder: "18 mm / 24 mm" },
  { key: "Core Board", placeholder: "Waterproof PVC Foam Board" },
  { key: "Configuration", placeholder: "Floor-to-ceiling modular setup" },
  { key: "Lighting", placeholder: "Warm 3000K recessed LED profile" },
  { key: "Protection", placeholder: "100% Waterproof & Termite Proof" },
  { key: "Warranty", placeholder: "5–10 Years Material Warranty" },
  { key: "Installation", placeholder: "2–4 days clean dry installation" },
  { key: "Dimensions", placeholder: "Custom made-to-measure" },
];

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function ProductEditor({
  initial,
  categories,
  onCancel,
  onSaved,
  onNotify,
}: {
  initial: AdminProject | null;
  categories: AdminCategory[];
  onCancel: () => void;
  onSaved: (message: string) => void;
  onNotify: (type: "success" | "error" | "info", message: string) => void;
}) {
  const isEditing = Boolean(initial?.id);
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [categoryId, setCategoryId] = useState(
    initial?.categoryId ?? categories[0]?.id ?? "",
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [coverUrl, setCoverUrl] = useState(initial?.coverUrl ?? "");
  const [coverAlt, setCoverAlt] = useState(initial?.coverAlt ?? "");
  const [videoUrl, setVideoUrl] = useState(initial?.videoUrl ?? "");
  const [startingPrice, setStartingPrice] = useState(
    initial?.startingPrice != null ? String(initial.startingPrice) : "",
  );
  const [featured, setFeatured] = useState(Boolean(initial?.featured));
  const [published, setPublished] = useState(
    initial ? Boolean(initial.published) : true,
  );
  const [sample, setSample] = useState(
    initial ? Boolean(initial.sample) : false,
  );

  // Specifications key-value state
  const [specs, setSpecs] = useState<SpecEntry[]>(() => {
    const entries = Object.entries(initial?.specifications ?? {});
    return entries.map(([key, value]) => ({
      id: makeId(),
      key,
      value: String(value),
    }));
  });
  const [rawJsonMode, setRawJsonMode] = useState(false);
  const [rawJsonText, setRawJsonText] = useState(() =>
    JSON.stringify(initial?.specifications ?? {}, null, 2),
  );

  // Inline gallery state
  const [gallery, setGallery] = useState<GalleryDraft[]>(() =>
    (initial?.images ?? []).map((img) => ({
      tempId: img.id,
      id: img.id,
      imageUrl: img.imageUrl,
      alt: img.alt,
    })),
  );
  const [removedImageIds, setRemovedImageIds] = useState<string[]>([]);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [galleryDragging, setGalleryDragging] = useState(false);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [lightbox, setLightbox] = useState<{
    items: { src: string; alt: string; isVideo?: boolean }[];
    index: number;
  } | null>(null);

  const selectedCategory = categories.find((c) => c.id === categoryId);

  const completeness = useMemo(() => {
    const checks = [
      { label: "Title & description", ok: Boolean(name.trim() && description.trim()) },
      { label: "Cover image & alt", ok: Boolean(coverUrl.trim() && (coverAlt.trim() || name.trim())) },
      { label: "Category selected", ok: Boolean(categoryId) },
      { label: "Gallery angles", ok: gallery.length > 0 },
      { label: "Walkthrough video", ok: Boolean(videoUrl.trim()) },
      {
        label: "Specifications",
        ok: specs.some((s) => s.key.trim() && s.value.trim()),
      },
      { label: "Starting price", ok: Boolean(startingPrice.trim()) },
    ];
    const done = checks.filter((c) => c.ok).length;
    return { checks, percent: Math.round((done / checks.length) * 100) };
  }, [name, description, coverUrl, coverAlt, categoryId, gallery.length, videoUrl, specs, startingPrice]);

  async function handleGalleryFiles(fileList: FileList | null) {
    if (!fileList?.length) return;
    setUploadingGallery(true);
    setError("");
    const files = Array.from(fileList);
    let uploaded = 0;
    try {
      for (const file of files) {
        const url = await uploadAdminImage(file);
        const angleNumber = gallery.length + uploaded + 1;
        setGallery((prev) => [
          ...prev,
          {
            tempId: makeId(),
            imageUrl: url,
            alt: `${name.trim() || "PVC interior design"} — angle ${angleNumber}`,
          },
        ]);
        uploaded += 1;
      }
      if (uploaded > 0) {
        onNotify(
          "info",
          `${uploaded} gallery photo${uploaded > 1 ? "s" : ""} uploaded. Click Save Design to publish.`,
        );
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUploadingGallery(false);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  }

  function moveGallery(idx: number, dir: -1 | 1) {
    setGallery((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  }

  function removeGalleryItem(item: GalleryDraft) {
    setGallery((prev) => prev.filter((g) => g.tempId !== item.tempId));
    if (item.id) {
      setRemovedImageIds((prev) => [...prev, item.id!]);
    }
  }

  function toggleJsonMode() {
    if (!rawJsonMode) {
      const obj: Record<string, string> = {};
      for (const entry of specs) {
        if (entry.key.trim() && entry.value.trim()) {
          obj[entry.key.trim()] = entry.value.trim();
        }
      }
      setRawJsonText(JSON.stringify(obj, null, 2));
      setRawJsonMode(true);
    } else {
      try {
        const parsed = rawJsonText.trim()
          ? (JSON.parse(rawJsonText) as Record<string, unknown>)
          : {};
        if (typeof parsed !== "object" || Array.isArray(parsed) || !parsed) {
          throw new Error("Specifications must be a JSON object.");
        }
        setSpecs(
          Object.entries(parsed).map(([key, value]) => ({
            id: makeId(),
            key,
            value: String(value),
          })),
        );
        setRawJsonMode(false);
        setError("");
      } catch (err) {
        setError(errorMessage(err));
      }
    }
  }

  function addPresetSpec(preset: { key: string; placeholder: string }) {
    if (specs.some((s) => s.key.toLowerCase() === preset.key.toLowerCase())) {
      return;
    }
    setSpecs((prev) => [
      ...prev,
      { id: makeId(), key: preset.key, value: "" },
    ]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Design title is required.");
    if (!slug.trim()) return setError("URL slug is required.");
    if (!categoryId) return setError("Please choose a category.");
    if (!description.trim()) return setError("Description is required.");
    if (!coverUrl.trim()) return setError("Please upload or provide a cover image.");

    let specifications: Record<string, string> | undefined;
    if (rawJsonMode) {
      if (rawJsonText.trim()) {
        try {
          const parsed = JSON.parse(rawJsonText) as Record<string, unknown>;
          if (typeof parsed !== "object" || Array.isArray(parsed) || !parsed) {
            throw new Error("Specifications must be a key-value JSON object.");
          }
          const clean: Record<string, string> = {};
          for (const [k, v] of Object.entries(parsed)) {
            if (k.trim() && String(v).trim()) clean[k.trim()] = String(v).trim();
          }
          if (Object.keys(clean).length) specifications = clean;
        } catch (err) {
          return setError(errorMessage(err));
        }
      }
    } else {
      const clean: Record<string, string> = {};
      for (const entry of specs) {
        if (entry.key.trim() && entry.value.trim()) {
          clean[entry.key.trim()] = entry.value.trim();
        }
      }
      if (Object.keys(clean).length) specifications = clean;
    }

    const parsedPrice = startingPrice.trim()
      ? Math.round(Number(startingPrice))
      : null;
    if (parsedPrice !== null && (!Number.isFinite(parsedPrice) || parsedPrice <= 0)) {
      return setError("Starting price must be a positive number.");
    }

    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      categoryId,
      description: description.trim(),
      coverUrl: coverUrl.trim(),
      coverAlt: coverAlt.trim() || name.trim(),
      videoUrl: videoUrl.trim() || null,
      startingPrice: parsedPrice,
      specifications,
      featured,
      published,
      sample,
    };

    setSaving(true);
    try {
      const saved = await adminRequest<AdminProject>(
        isEditing ? `projects/${initial!.id}` : "projects",
        jsonBody(isEditing ? "PUT" : "POST", payload),
      );

      // Sync removed gallery images
      for (const removeId of removedImageIds) {
        await adminRequest(`project-images/${removeId}`, { method: "DELETE" });
      }
      // Sync created / updated gallery images
      for (let i = 0; i < gallery.length; i += 1) {
        const item = gallery[i];
        const imgPayload = {
          projectId: saved.id,
          imageUrl: item.imageUrl,
          alt: item.alt.trim() || `${saved.name} view ${i + 1}`,
          sortOrder: i,
        };
        if (item.id) {
          await adminRequest(
            `project-images/${item.id}`,
            jsonBody("PUT", imgPayload),
          );
        } else {
          await adminRequest("project-images", jsonBody("POST", imgPayload));
        }
      }

      onSaved(
        isEditing
          ? `Updated “${saved.name}” successfully.`
          : `Published new design “${saved.name}”.`,
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      {/* Sticky WordPress-Style Editor Header */}
      <div className="sticky top-[4.25rem] z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6dcd0] bg-white/95 px-4 py-3 shadow-sm backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-3">
          <AdminButton variant="outline" size="sm" onClick={onCancel}>
            <ArrowLeft size={15} /> Back to Designs
          </AdminButton>
          <div className="min-w-0">
            <h2 className="truncate font-heading text-base font-extrabold text-foreground">
              {isEditing ? `Edit: ${initial!.name}` : "Add New Design"}
            </h2>
            <p className="text-xs text-muted">
              {isEditing
                ? `Last saved · /design/${slug || initial!.slug}`
                : "Create a full PVC design listing with photos, video & specs"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isEditing && published && (
            <Link
              href={`/design/${encodeURIComponent(slug || initial!.slug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#dfd6c8] bg-white px-3 text-xs font-semibold text-foreground transition-colors hover:bg-[#faf5ee]"
            >
              <Eye size={14} /> View Live
            </Link>
          )}
          <AdminButton type="submit" disabled={saving}>
            {saving ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}
            {saving
              ? "Saving…"
              : isEditing
                ? "Update Design"
                : published
                  ? "Publish Design"
                  : "Save Draft"}
          </AdminButton>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm font-semibold text-[#b91c1c]"
        >
          {error}
        </div>
      )}

      {/* 2-Column WordPress Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Editor Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Core Details Card */}
          <section className="rounded-2xl border border-[#e8dfd3] bg-white p-5 sm:p-6">
            <h3 className="font-heading text-base font-bold text-foreground">
              Basic Information
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              Title, URL permalink, and descriptive story shown on the storefront
            </p>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="prod-name" className={adminLabelClass}>
                  Design Name <span className="text-action">*</span>
                </label>
                <input
                  id="prod-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    const next = e.target.value;
                    setName(next);
                    if (!slugTouched) setSlug(slugify(next));
                  }}
                  placeholder="e.g. Fluted Oak Living Room Feature Wall"
                  className={`${adminInputClass} text-base font-semibold`}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="prod-slug" className={`${adminLabelClass} mb-0`}>
                    URL Permalink (Slug) <span className="text-action">*</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSlug(slugify(name));
                        setSlugTouched(false);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-action hover:underline"
                    >
                      <Wand2 size={11} /> Auto from title
                    </button>
                    {slug && <CopyButton value={`/design/${slug}`} label="Copy path" />}
                  </div>
                </div>
                <div className="flex items-center overflow-hidden rounded-xl border border-[#dfd6c8] bg-[#faf7f2] focus-within:border-action focus-within:ring-2 focus-within:ring-action/15">
                  <span className="shrink-0 border-r border-[#e4dacb] px-3 py-2 text-xs font-semibold text-muted">
                    /design/
                  </span>
                  <input
                    id="prod-slug"
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="fluted-oak-feature-wall"
                    className="min-h-10 w-full bg-white px-3 text-sm font-medium text-foreground focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="prod-description"
                    className={`${adminLabelClass} mb-0`}
                  >
                    Description <span className="text-action">*</span>
                  </label>
                  <span className="text-[11px] font-medium text-muted">
                    {description.length} / 4000
                  </span>
                </div>
                <textarea
                  id="prod-description"
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the PVC panel texture, lighting accents, room suitability, and finish highlights…"
                  className={`${adminInputClass} resize-y leading-relaxed`}
                />
              </div>
            </div>
          </section>

          {/* Media Card: Cover + Walkthrough Video + Gallery */}
          <section className="rounded-2xl border border-[#e8dfd3] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  Photos & Walkthrough Video
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  Cover photo, MP4/WebM walkthrough reel, and multi-angle gallery
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <StatusBadge tone={coverUrl ? "success" : "warning"}>
                  {coverUrl ? "Cover ready" : "Cover needed"}
                </StatusBadge>
                {videoUrl && <StatusBadge tone="accent">Video attached</StatusBadge>}
              </div>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="space-y-3">
                <MediaUploader
                  label="Main Cover Image"
                  value={coverUrl}
                  onChange={(url) => {
                    setCoverUrl(url);
                    if (!coverAlt && name) setCoverAlt(name);
                  }}
                  kind="image"
                  required
                  onPreview={(src) =>
                    setLightbox({
                      items: [{ src, alt: coverAlt || name || "Cover image" }],
                      index: 0,
                    })
                  }
                />
                <div>
                  <label htmlFor="prod-cover-alt" className={adminLabelClass}>
                    Cover Image Alt Text (SEO){" "}
                    <span className="text-action">*</span>
                  </label>
                  <input
                    id="prod-cover-alt"
                    type="text"
                    required
                    value={coverAlt}
                    onChange={(e) => setCoverAlt(e.target.value)}
                    placeholder="e.g. Oak-grain vertical PVC feature wall with cove LEDs"
                    className={adminInputClass}
                  />
                </div>
              </div>

              <div>
                <MediaUploader
                  label="Walkthrough Video (Optional)"
                  value={videoUrl}
                  onChange={setVideoUrl}
                  kind="video"
                  helperText="Appears as the first slide in the product detail media player."
                  onPreview={(src) =>
                    setLightbox({
                      items: [
                        {
                          src,
                          alt: `${name || "Design"} walkthrough video`,
                          isVideo: true,
                        },
                      ],
                      index: 0,
                    })
                  }
                />
              </div>
            </div>

            {/* Inline Multi-Angle Gallery */}
            <div className="mt-6 border-t border-[#efe7dc] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-foreground">
                    Product Gallery Angles ({gallery.length})
                  </h4>
                  <p className="text-xs text-muted">
                    Add left, right, close-up, or night-lighting shots — saved automatically with this design
                  </p>
                </div>
                <AdminButton
                  variant="outline"
                  size="sm"
                  disabled={uploadingGallery}
                  onClick={() => galleryInputRef.current?.click()}
                >
                  {uploadingGallery ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <UploadCloud size={14} />
                  )}
                  Upload Angles
                </AdminButton>
                <input
                  ref={galleryInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => void handleGalleryFiles(e.target.files)}
                />
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setGalleryDragging(true);
                }}
                onDragLeave={() => setGalleryDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setGalleryDragging(false);
                  void handleGalleryFiles(e.dataTransfer.files);
                }}
                className={`mt-3 rounded-2xl border-2 border-dashed p-3.5 transition-colors ${
                  galleryDragging
                    ? "border-accent bg-[#fff5ec]"
                    : "border-[#e4dacb] bg-[#faf7f2]/60"
                }`}
              >
                {gallery.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center py-6 text-center"
                  >
                    <ImageIcon size={24} className="text-action/70" />
                    <p className="mt-2 text-xs font-semibold text-foreground">
                      Drag & drop multiple gallery photos here, or click to select
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      Each photo is optimized to WebP and displayed in the design gallery rail
                    </p>
                  </button>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {gallery.map((item, idx) => {
                      const src = resolveAdminMedia(item.imageUrl);
                      return (
                        <div
                          key={item.tempId}
                          className="group overflow-hidden rounded-xl border border-[#e6ddd0] bg-white shadow-xs"
                        >
                          <div className="relative aspect-[4/3] overflow-hidden bg-[#f1eae0]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={src}
                              alt={item.alt}
                              className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <span className="absolute left-2 top-2 rounded-md bg-navy/80 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                              #{idx + 1}
                            </span>
                            <div className="absolute right-2 top-2 flex items-center gap-1">
                              <button
                                type="button"
                                aria-label="Preview photo"
                                onClick={() =>
                                  setLightbox({
                                    items: gallery.map((g) => ({
                                      src: resolveAdminMedia(g.imageUrl),
                                      alt: g.alt,
                                    })),
                                    index: idx,
                                  })
                                }
                                className="grid size-7 place-items-center rounded-lg bg-navy/75 text-white backdrop-blur-xs hover:bg-navy"
                              >
                                <Maximize2 size={12} />
                              </button>
                              <button
                                type="button"
                                aria-label="Remove gallery photo"
                                onClick={() => removeGalleryItem(item)}
                                className="grid size-7 place-items-center rounded-lg bg-[#b91c1c]/85 text-white backdrop-blur-xs hover:bg-[#991b1b]"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                          <div className="space-y-1.5 p-2.5">
                            <input
                              type="text"
                              value={item.alt}
                              onChange={(e) =>
                                setGallery((prev) =>
                                  prev.map((g) =>
                                    g.tempId === item.tempId
                                      ? { ...g, alt: e.target.value }
                                      : g,
                                  ),
                                )
                              }
                              placeholder="Angle / caption alt text"
                              className="w-full rounded-lg border border-[#e6ddd0] px-2 py-1 text-xs focus:border-action focus:outline-none"
                            />
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-semibold text-muted">
                                Order {idx + 1}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => moveGallery(idx, -1)}
                                  aria-label="Move left"
                                  className="grid size-6 place-items-center rounded border border-[#e4dacb] text-muted hover:bg-[#f6efe5] hover:text-foreground disabled:opacity-35"
                                >
                                  <ChevronLeft size={12} />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === gallery.length - 1}
                                  onClick={() => moveGallery(idx, 1)}
                                  aria-label="Move right"
                                  className="grid size-6 place-items-center rounded border border-[#e4dacb] text-muted hover:bg-[#f6efe5] hover:text-foreground disabled:opacity-35"
                                >
                                  <ChevronRight size={12} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="flex min-h-[160px] flex-col items-center justify-center rounded-xl border border-dashed border-[#d6c9b7] bg-white/70 p-4 text-center text-xs font-semibold text-action transition-colors hover:border-action hover:bg-[#fffaf5]"
                    >
                      <Plus size={20} />
                      <span className="mt-1">Add more angles</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Specifications Builder Card */}
          <section className="rounded-2xl border border-[#e8dfd3] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  Technical Specifications
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  Material, finish, thickness, lighting, warranty, and room details shown in the Specifications tab
                </p>
              </div>
              <button
                type="button"
                onClick={toggleJsonMode}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e4dacb] px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:bg-[#f6efe5] hover:text-foreground"
              >
                <Code2 size={13} />
                {rawJsonMode ? "Visual Builder" : "Raw JSON"}
              </button>
            </div>

            {rawJsonMode ? (
              <div className="mt-4">
                <textarea
                  rows={7}
                  value={rawJsonText}
                  onChange={(e) => setRawJsonText(e.target.value)}
                  className={`${adminInputClass} font-mono text-xs`}
                />
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {/* Preset Chips */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                    Quick-add interior specs:
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {SPEC_PRESETS.map((preset) => {
                      const used = specs.some(
                        (s) => s.key.toLowerCase() === preset.key.toLowerCase(),
                      );
                      return (
                        <button
                          key={preset.key}
                          type="button"
                          disabled={used}
                          onClick={() => addPresetSpec(preset)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
                            used
                              ? "border-[#e6ddd0] bg-[#f4f0ea] text-[#a39b8f] line-through"
                              : "border-[#ead4bd] bg-[#fffaf5] text-action hover:bg-[#fbf0e4]"
                          }`}
                        >
                          <Plus size={11} /> {preset.key}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Rows */}
                <div className="space-y-2.5">
                  {specs.map((entry) => {
                    const matchedPreset = SPEC_PRESETS.find(
                      (p) => p.key.toLowerCase() === entry.key.toLowerCase(),
                    );
                    return (
                      <div
                        key={entry.id}
                        className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.5fr_auto]"
                      >
                        <input
                          type="text"
                          value={entry.key}
                          onChange={(e) =>
                            setSpecs((prev) =>
                              prev.map((s) =>
                                s.id === entry.id
                                  ? { ...s, key: e.target.value }
                                  : s,
                              ),
                            )
                          }
                          placeholder="Label (e.g. Finish)"
                          className={adminInputClass}
                        />
                        <input
                          type="text"
                          value={entry.value}
                          onChange={(e) =>
                            setSpecs((prev) =>
                              prev.map((s) =>
                                s.id === entry.id
                                  ? { ...s, value: e.target.value }
                                  : s,
                              ),
                            )
                          }
                          placeholder={
                            matchedPreset?.placeholder ?? "Specification value"
                          }
                          className={adminInputClass}
                        />
                        <button
                          type="button"
                          aria-label="Remove specification"
                          onClick={() =>
                            setSpecs((prev) =>
                              prev.filter((s) => s.id !== entry.id),
                            )
                          }
                          className="grid min-h-10 min-w-10 place-items-center rounded-xl border border-[#ebe3d7] text-muted transition-colors hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <AdminButton
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setSpecs((prev) => [
                      ...prev,
                      { id: makeId(), key: "", value: "" },
                    ])
                  }
                >
                  <Plus size={14} /> Add Custom Spec Row
                </AdminButton>
              </div>
            )}
          </section>
        </div>

        {/* Right Sidebar Metaboxes (WordPress Publish + Organization) */}
        <div className="space-y-6 lg:col-span-4">
          {/* Publish Metabox */}
          <section className="rounded-2xl border border-[#e8dfd3] bg-white p-5">
            <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-foreground">
              Publishing & Visibility
            </h3>
            <div className="mt-4 space-y-2.5">
              <ToggleSwitch
                checked={published}
                onChange={setPublished}
                label="Published on Website"
                description="Live in catalog & accessible by URL"
              />
              <ToggleSwitch
                checked={featured}
                onChange={setFeatured}
                label="Featured Design"
                description="Pin to homepage Top Trending Designs"
              />
              <ToggleSwitch
                checked={sample}
                onChange={setSample}
                label="Concept / Sample"
                description="Show 'Design concept' label on card"
              />
            </div>

            {/* Listing Completeness Meter */}
            <div className="mt-5 rounded-xl border border-[#efe7dc] bg-[#fcfaf7] p-3.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-foreground">Listing Quality</span>
                <span className="text-action">{completeness.percent}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#ebe3d7]">
                <div
                  style={{ width: `${completeness.percent}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-action to-accent transition-all duration-300"
                />
              </div>
              <ul className="mt-3 space-y-1">
                {completeness.checks.map((item) => (
                  <li
                    key={item.label}
                    className={`flex items-center gap-1.5 text-[11px] font-medium ${
                      item.ok ? "text-[#1e7a41]" : "text-muted"
                    }`}
                  >
                    <CheckCircle2
                      size={12}
                      className={item.ok ? "text-success" : "text-[#ccc3b5]"}
                    />
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Category & Pricing Metabox */}
          <section className="rounded-2xl border border-[#e8dfd3] bg-white p-5">
            <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-foreground">
              Category & Pricing
            </h3>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="prod-category" className={adminLabelClass}>
                  Category <span className="text-action">*</span>
                </label>
                <select
                  id="prod-category"
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className={adminInputClass}
                >
                  <option value="" disabled>
                    Choose a category…
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} {!cat.published ? "(Draft)" : ""}
                    </option>
                  ))}
                </select>
                {selectedCategory?.imageUrl && (
                  <div className="mt-2.5 flex items-center gap-2.5 rounded-xl border border-[#efe7dc] bg-[#fcfaf7] p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveAdminMedia(selectedCategory.imageUrl)}
                      alt={selectedCategory.name}
                      className="size-10 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-foreground">
                        {selectedCategory.name}
                      </div>
                      <div className="text-[11px] text-muted">
                        /designs?category={selectedCategory.slug}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="prod-price" className={adminLabelClass}>
                  Starting Price (₹ / sq ft)
                </label>
                <div className="relative">
                  <IndianRupee
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    id="prod-price"
                    type="number"
                    min={1}
                    max={10000000}
                    value={startingPrice}
                    onChange={(e) => setStartingPrice(e.target.value)}
                    placeholder="Leave blank for Quote on request"
                    className={`${adminInputClass} pl-8`}
                  />
                </div>
                <div className="mt-2 rounded-lg bg-[#fbf4ec] px-3 py-2 text-xs font-semibold text-action">
                  Storefront badge:{" "}
                  {startingPrice && Number(startingPrice) > 0
                    ? `Starting ₹${new Intl.NumberFormat("en-IN").format(Number(startingPrice))} / sq ft`
                    : "No price shown (Quote only)"}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <ImageLightbox
        items={lightbox?.items ?? []}
        index={lightbox?.index ?? null}
        onChangeIndex={(next) =>
          setLightbox((prev) => (prev ? { ...prev, index: next } : null))
        }
        onClose={() => setLightbox(null)}
      />
    </motion.form>
  );
}

export function DesignsView({
  projects,
  categories,
  loading,
  autoOpenNew = false,
  onEditorChange,
  onRefresh,
  onDelete,
  onNotify,
}: {
  projects: AdminProject[];
  categories: AdminCategory[];
  loading: boolean;
  autoOpenNew?: boolean;
  onEditorChange?: (active: boolean) => void;
  onRefresh: () => void;
  onDelete: (project: AdminProject) => void;
  onNotify: (type: "success" | "error" | "info", message: string) => void;
}) {
  const [mode, setMode] = useState<"list" | "editor">(
    autoOpenNew ? "editor" : "list",
  );
  const [editing, setEditing] = useState<AdminProject | null>(null);
  const [viewLayout, setViewLayout] = useState<"grid" | "table">("grid");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "PUBLISHED" | "DRAFT" | "FEATURED" | "VIDEO"
  >("ALL");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  function openProductEditor(item: AdminProject | null) {
    setEditing(item);
    setMode("editor");
    onEditorChange?.(true);
  }

  function closeProductEditor() {
    setMode("list");
    setEditing(null);
    onEditorChange?.(false);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (categoryFilter !== "ALL" && p.categoryId !== categoryFilter)
        return false;
      if (statusFilter === "PUBLISHED" && !p.published) return false;
      if (statusFilter === "DRAFT" && p.published) return false;
      if (statusFilter === "FEATURED" && !p.featured) return false;
      if (statusFilter === "VIDEO" && !p.videoUrl) return false;
      if (!q) return true;
      return [p.name, p.slug, p.description, p.category?.name ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [projects, categoryFilter, statusFilter, query]);

  async function quickTogglePublish(project: AdminProject) {
    setTogglingId(project.id);
    try {
      await adminRequest(
        `projects/${project.id}`,
        jsonBody("PUT", {
          slug: project.slug,
          name: project.name,
          description: project.description,
          categoryId: project.categoryId,
          coverUrl: project.coverUrl,
          coverAlt: project.coverAlt,
          videoUrl: project.videoUrl ?? null,
          specifications: project.specifications ?? undefined,
          startingPrice: project.startingPrice ?? null,
          featured: project.featured,
          published: !project.published,
          sample: project.sample,
        }),
      );
      onNotify(
        "success",
        !project.published
          ? `Published “${project.name}”.`
          : `Moved “${project.name}” to Drafts.`,
      );
      onRefresh();
    } catch (err) {
      onNotify("error", errorMessage(err));
    } finally {
      setTogglingId(null);
    }
  }

  function startDuplicate(project: AdminProject) {
    openProductEditor({
      ...project,
      id: "",
      name: `${project.name} (Copy)`,
      slug: `${project.slug}-copy-${Math.floor(Math.random() * 900 + 100)}`,
      published: false,
      images: [],
    });
  }

  if (mode === "editor") {
    return (
      <ProductEditor
        key={editing?.id || editing?.slug || "new"}
        initial={editing}
        categories={categories}
        onCancel={closeProductEditor}
        onNotify={onNotify}
        onSaved={(message) => {
          closeProductEditor();
          onNotify("success", message);
          onRefresh();
        }}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e8dfd3] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ["ALL", `All (${projects.length})`],
                [
                  "PUBLISHED",
                  `Published (${projects.filter((p) => p.published).length})`,
                ],
                [
                  "DRAFT",
                  `Drafts (${projects.filter((p) => !p.published).length})`,
                ],
                [
                  "FEATURED",
                  `Featured (${projects.filter((p) => p.featured).length})`,
                ],
                [
                  "VIDEO",
                  `With Video (${projects.filter((p) => p.videoUrl).length})`,
                ],
              ] as const
            ).map(([key, label]) => {
              const active = statusFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "bg-navy text-white"
                      : "text-[#5c554b] hover:bg-[#f5efe6] hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-xl border border-[#e4dacb] bg-[#faf7f2] p-0.5">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewLayout("grid")}
                className={`grid size-8 place-items-center rounded-lg transition-colors ${
                  viewLayout === "grid"
                    ? "bg-white text-action shadow-xs"
                    : "text-muted hover:text-foreground"
                }`}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                aria-label="Table view"
                onClick={() => setViewLayout("table")}
                className={`grid size-8 place-items-center rounded-lg transition-colors ${
                  viewLayout === "table"
                    ? "bg-white text-action shadow-xs"
                    : "text-muted hover:text-foreground"
                }`}
              >
                <List size={16} />
              </button>
            </div>
            <AdminButton onClick={() => openProductEditor(null)}>
              <Plus size={16} /> Add New Design
            </AdminButton>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a9083]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search designs by title, slug, description…"
              className="w-full rounded-xl border border-[#dfd6c8] bg-[#fcfaf7] py-2 pl-9 pr-8 text-sm focus:border-action focus:bg-white focus:outline-none focus:ring-2 focus:ring-action/15"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-foreground"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-10 rounded-xl border border-[#dfd6c8] bg-[#fcfaf7] px-3.5 text-sm font-medium text-foreground focus:border-action focus:bg-white focus:outline-none sm:w-56"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Content */}
      {loading && projects.length === 0 ? (
        <SkeletonGrid count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Layers}
          title={
            projects.length === 0
              ? "No designs in your catalog yet"
              : "No designs match your filters"
          }
          description="Create rich PVC wall panel, ceiling, wardrobe, or modular kitchen listings with photos, walkthrough videos, and specifications."
          action={
            <AdminButton onClick={() => openProductEditor(null)}>
              <Plus size={16} /> Create First Design
            </AdminButton>
          }
        />
      ) : viewLayout === "grid" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((project) => {
              const photoCount = 1 + (project.images?.length ?? 0);
              const specCount = Object.keys(project.specifications ?? {}).length;
              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#e8dfd3] bg-white shadow-[0_2px_10px_-4px_rgba(20,32,43,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d7c4ae] hover:shadow-[0_14px_32px_-16px_rgba(20,32,43,0.16)]"
                >
                  {/* Cover Thumbnail */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#efe8dd]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveAdminMedia(project.coverUrl)}
                      alt={project.coverAlt}
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/65 via-transparent to-navy/25" />

                    {/* Top badges */}
                    <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                      <StatusBadge
                        tone={project.published ? "success" : "neutral"}
                        dot
                      >
                        {project.published ? "Published" : "Draft"}
                      </StatusBadge>
                      {project.featured && (
                        <StatusBadge tone="warning">
                          <Star size={10} className="fill-current" /> Featured
                        </StatusBadge>
                      )}
                      {project.sample && (
                        <StatusBadge tone="info">Concept</StatusBadge>
                      )}
                    </div>

                    {/* Top-right quick links */}
                    <div className="absolute right-3 top-3 flex items-center gap-1.5 opacity-95 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                      {project.published && (
                        <Link
                          href={`/design/${encodeURIComponent(project.slug)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open live page"
                          className="grid size-8 place-items-center rounded-lg bg-white/90 text-foreground shadow-sm backdrop-blur-xs transition-colors hover:bg-white hover:text-action"
                        >
                          <ExternalLink size={14} />
                        </Link>
                      )}
                      <button
                        type="button"
                        title="Edit design"
                        onClick={() => openProductEditor(project)}
                        className="grid size-8 place-items-center rounded-lg bg-white/90 text-foreground shadow-sm backdrop-blur-xs transition-colors hover:bg-white hover:text-action"
                      >
                        <Pencil size={14} />
                      </button>
                    </div>

                    {/* Bottom media badges */}
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-[11px] font-bold text-white">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-navy/75 px-2 py-0.5 backdrop-blur-xs">
                        <ImageIcon size={11} /> {photoCount} photo
                        {photoCount > 1 ? "s" : ""}
                      </span>
                      {project.videoUrl && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-accent/90 px-2 py-0.5 backdrop-blur-xs">
                          <Film size={11} /> Video
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-action">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Tag size={11} />
                        {project.category?.name ?? "Uncategorized"}
                      </span>
                      {specCount > 0 && (
                        <span className="shrink-0 rounded bg-[#f5efe6] px-1.5 py-0.5 text-[10px] text-muted">
                          {specCount} spec{specCount > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 line-clamp-1 font-heading text-base font-extrabold text-foreground transition-colors group-hover:text-action">
                      {project.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {project.description}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-xs font-bold text-foreground">
                      <span>{formatINR(project.startingPrice)}</span>
                      <span className="truncate font-mono text-[11px] font-normal text-muted">
                        /{project.slug}
                      </span>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="flex items-center justify-between gap-2 border-t border-[#efe7dc] bg-[#fcfaf7] px-4 py-2.5">
                    <button
                      type="button"
                      disabled={togglingId === project.id}
                      onClick={() => void quickTogglePublish(project)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold text-foreground transition-colors hover:bg-[#f0e8dc]"
                    >
                      {togglingId === project.id ? (
                        <Loader2 size={13} className="animate-spin text-action" />
                      ) : (
                        <span
                          className={`size-2 rounded-full ${
                            project.published ? "bg-success" : "bg-[#b8afa2]"
                          }`}
                        />
                      )}
                      {project.published ? "Unpublish" : "Publish"}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startDuplicate(project)}
                        title="Duplicate design"
                        className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-[#f1eae0] hover:text-foreground"
                      >
                        <CopyIcon size={14} />
                      </button>
                      <AdminButton
                        variant="outline"
                        size="sm"
                        onClick={() => openProductEditor(project)}
                      >
                        <Pencil size={13} /> Edit
                      </AdminButton>
                      <button
                        type="button"
                        onClick={() => onDelete(project)}
                        aria-label={`Delete ${project.name}`}
                        className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      ) : (
        /* WordPress Data Table View */
        <div className="overflow-hidden rounded-2xl border border-[#e8dfd3] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#ebe3d7] bg-[#faf7f2] text-[11px] font-bold uppercase tracking-wider text-muted">
                  <th className="px-4 py-3">Design</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Media</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1eae0]">
                {filtered.map((project) => {
                  const photoCount = 1 + (project.images?.length ?? 0);
                  return (
                    <tr
                      key={project.id}
                      className="group transition-colors hover:bg-[#fcfaf6]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={resolveAdminMedia(project.coverUrl)}
                            alt={project.coverAlt}
                            className="size-12 shrink-0 rounded-xl object-cover ring-1 ring-[#e8dfd3]"
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => openProductEditor(project)}
                              className="truncate text-left font-heading font-bold text-foreground hover:text-action"
                            >
                              {project.name}
                            </button>
                            <div className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                              <span className="font-mono">/{project.slug}</span>
                              {project.featured && (
                                <span className="inline-flex items-center gap-0.5 text-[#b45309]">
                                  <Sparkles size={11} /> Featured
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-foreground">
                        {project.category?.name ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 text-xs">
                          <StatusBadge tone="neutral">
                            <ImageIcon size={11} /> {photoCount}
                          </StatusBadge>
                          {project.videoUrl && (
                            <StatusBadge tone="accent">
                              <Film size={11} /> Video
                            </StatusBadge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-foreground">
                        {formatINR(project.startingPrice)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={togglingId === project.id}
                          onClick={() => void quickTogglePublish(project)}
                          title="Click to toggle publish status"
                        >
                          <StatusBadge
                            tone={project.published ? "success" : "neutral"}
                            dot
                          >
                            {project.published ? "Published" : "Draft"}
                          </StatusBadge>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {project.published && (
                            <Link
                              href={`/design/${encodeURIComponent(project.slug)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="View live"
                              className="grid size-8 place-items-center rounded-lg text-muted hover:bg-[#f2ebe0] hover:text-foreground"
                            >
                              <ExternalLink size={14} />
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => startDuplicate(project)}
                            title="Duplicate"
                            className="grid size-8 place-items-center rounded-lg text-muted hover:bg-[#f2ebe0] hover:text-foreground"
                          >
                            <CopyIcon size={14} />
                          </button>
                          <AdminButton
                            variant="outline"
                            size="sm"
                            onClick={() => openProductEditor(project)}
                          >
                            Edit
                          </AdminButton>
                          <button
                            type="button"
                            onClick={() => onDelete(project)}
                            aria-label={`Delete ${project.name}`}
                            className="grid size-8 place-items-center rounded-lg text-muted hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
