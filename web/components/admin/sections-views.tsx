"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Film,
  FolderKanban,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Loader2,
  MapPin,
  Maximize2,
  Megaphone,
  Pencil,
  Plus,
  Save,
  Search,
  ShieldCheck,
  SplitSquareHorizontal,
  Star,
  Trash2,
  UploadCloud,
  Wand2,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  adminRequest,
  errorMessage,
  formatDate,
  getInitials,
  jsonBody,
  resolveAdminMedia,
  slugify,
  uploadAdminImage,
  type AdminBanner,
  type AdminCategory,
  type AdminComparison,
  type AdminFaq,
  type AdminProject,
  type AdminProjectImage,
  type AdminReview,
  type AdminSetting,
} from "./types";
import {
  AdminButton,
  EmptyState,
  ImageLightbox,
  MediaUploader,
  SkeletonGrid,
  SlideDrawer,
  StatusBadge,
  ToggleSwitch,
  adminInputClass,
  adminLabelClass,
} from "./ui-primitives";

type NotifyFn = (type: "success" | "error" | "info", message: string) => void;

/* ============================================================================
   1. CATEGORIES VIEW
============================================================================ */
export function CategoriesView({
  categories,
  loading,
  autoOpenNew = false,
  onRefresh,
  onDelete,
  onNotify,
}: {
  categories: AdminCategory[];
  loading: boolean;
  autoOpenNew?: boolean;
  onRefresh: () => void;
  onDelete: (item: AdminCategory) => void;
  onNotify: NotifyFn;
}) {
  const [drawerOpen, setDrawerOpen] = useState(autoOpenNew);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [query, setQuery] = useState("");

  // Form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sortOrder, setSortOrder] = useState(() => String(categories.length));
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function openEditor(item: AdminCategory | null) {
    setEditing(item);
    setName(item?.name ?? "");
    setSlug(item?.slug ?? "");
    setSlugTouched(Boolean(item?.slug));
    setDescription(item?.description ?? "");
    setImageUrl(item?.imageUrl ?? "");
    setSortOrder(String(item?.sortOrder ?? categories.length));
    setPublished(item ? item.published : true);
    setError("");
    setDrawerOpen(true);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) =>
      `${c.name} ${c.slug} ${c.description}`.toLowerCase().includes(q),
    );
  }, [categories, query]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim() || null,
        sortOrder: Math.max(0, Number(sortOrder) || 0),
        published,
      };
      await adminRequest(
        editing ? `categories/${editing.id}` : "categories",
        jsonBody(editing ? "PUT" : "POST", payload),
      );
      setDrawerOpen(false);
      onNotify(
        "success",
        editing ? `Category “${payload.name}” updated.` : `Category “${payload.name}” created.`,
      );
      onRefresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e8dfd3] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a9083]"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search categories…"
            className="w-full rounded-xl border border-[#dfd6c8] bg-[#fcfaf7] py-2 pl-9 pr-3 text-sm focus:border-action focus:bg-white focus:outline-none"
          />
        </div>
        <AdminButton onClick={() => openEditor(null)}>
          <Plus size={16} /> Add Category
        </AdminButton>
      </div>

      {loading && categories.length === 0 ? (
        <SkeletonGrid count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No categories found"
          description="Group your PVC designs by room or product type like Wall Panels, Ceilings, Wardrobes, and Modular Kitchens."
          action={
            <AdminButton onClick={() => openEditor(null)}>
              <Plus size={16} /> Create Category
            </AdminButton>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((cat) => (
            <motion.article
              key={cat.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#e8dfd3] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d7c4ae] hover:shadow-[0_14px_30px_-14px_rgba(20,32,43,0.14)]"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-[#efe8dd]">
                {cat.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={resolveAdminMedia(cat.imageUrl)}
                    alt={cat.name}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="grid size-full place-items-center text-muted">
                    <FolderKanban size={30} />
                  </div>
                )}
                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  <StatusBadge tone={cat.published ? "success" : "neutral"} dot>
                    {cat.published ? "Published" : "Draft"}
                  </StatusBadge>
                  <span className="rounded-full bg-navy/80 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                    Order #{cat.sortOrder}
                  </span>
                </div>
                <span className="absolute bottom-3 right-3 rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-bold text-foreground shadow-xs backdrop-blur-xs">
                  {cat._count?.projects ?? 0} design
                  {(cat._count?.projects ?? 0) === 1 ? "" : "s"}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-heading text-base font-extrabold text-foreground group-hover:text-action">
                  {cat.name}
                </h3>
                <span className="mt-0.5 font-mono text-[11px] text-muted">
                  /designs?category={cat.slug}
                </span>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                  {cat.description}
                </p>
              </div>

              <div className="flex items-center justify-end gap-1.5 border-t border-[#efe7dc] bg-[#fcfaf7] px-4 py-2.5">
                <AdminButton
                  variant="outline"
                  size="sm"
                  onClick={() => openEditor(cat)}
                >
                  <Pencil size={13} /> Edit
                </AdminButton>
                <button
                  type="button"
                  onClick={() => onDelete(cat)}
                  aria-label={`Delete ${cat.name}`}
                  className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <SlideDrawer
        open={drawerOpen}
        title={editing ? `Edit Category · ${editing.name}` : "New Category"}
        subtitle="Appears in site navigation, homepage collection & catalog filters"
        onClose={() => setDrawerOpen(false)}
        footer={
          <div className="flex items-center justify-end gap-2">
            <AdminButton variant="outline" onClick={() => setDrawerOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="category-form" disabled={saving}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {saving ? "Saving…" : "Save Category"}
            </AdminButton>
          </div>
        }
      >
        <form id="category-form" onSubmit={save} className="space-y-4">
          {error && (
            <p role="alert" className="rounded-xl bg-[#fef2f2] p-3 text-xs font-semibold text-[#b91c1c]">
              {error}
            </p>
          )}
          <div>
            <label className={adminLabelClass}>Category Name *</label>
            <input
              required
              value={name}
              onChange={(e) => {
                const next = e.target.value;
                setName(next);
                if (!slugTouched) setSlug(slugify(next));
              }}
              placeholder="e.g. PVC Wall Panels"
              className={adminInputClass}
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className={`${adminLabelClass} mb-0`}>Slug *</label>
              <button
                type="button"
                onClick={() => {
                  setSlug(slugify(name));
                  setSlugTouched(false);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-action hover:underline"
              >
                <Wand2 size={11} /> Auto
              </button>
            </div>
            <input
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              placeholder="wall-panels"
              className={adminInputClass}
            />
          </div>
          <div>
            <label className={adminLabelClass}>Description *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={adminInputClass}
            />
          </div>
          <MediaUploader
            label="Category Thumbnail"
            value={imageUrl}
            onChange={setImageUrl}
            kind="image"
          />
          <div>
            <label className={adminLabelClass}>Sort Order</label>
            <input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className={adminInputClass}
            />
          </div>
          <ToggleSwitch
            checked={published}
            onChange={setPublished}
            label="Published"
            description="Show this category and its designs publicly"
          />
        </form>
      </SlideDrawer>
    </div>
  );
}

/* ============================================================================
   2. MEDIA GALLERY VIEW (project-images)
============================================================================ */
export function MediaGalleryView({
  images,
  projects,
  loading,
  autoOpenNew = false,
  onRefresh,
  onDelete,
  onNotify,
}: {
  images: AdminProjectImage[];
  projects: AdminProject[];
  loading: boolean;
  autoOpenNew?: boolean;
  onRefresh: () => void;
  onDelete: (item: AdminProjectImage) => void;
  onNotify: NotifyFn;
}) {
  const [projectFilter, setProjectFilter] = useState("ALL");
  const [drawerOpen, setDrawerOpen] = useState(autoOpenNew);
  const [editing, setEditing] = useState<AdminProjectImage | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const [projectId, setProjectId] = useState(() => projects[0]?.id ?? "");
  const [imageUrl, setImageUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function openEditor(item: AdminProjectImage | null) {
    setEditing(item);
    setProjectId(item?.projectId ?? projects[0]?.id ?? "");
    setImageUrl(item?.imageUrl ?? "");
    setAlt(item?.alt ?? "");
    setSortOrder(String(item?.sortOrder ?? 0));
    setError("");
    setDrawerOpen(true);
  }

  const filtered = useMemo(
    () =>
      projectFilter === "ALL"
        ? images
        : images.filter((img) => img.projectId === projectFilter),
    [images, projectFilter],
  );

  const lightboxItems = useMemo(
    () =>
      filtered.map((img) => ({
        src: resolveAdminMedia(img.imageUrl),
        alt: `${img.project?.name ?? "Gallery"} — ${img.alt}`,
      })),
    [filtered],
  );

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!imageUrl.trim()) return setError("Please upload an image.");
    setSaving(true);
    setError("");
    try {
      const payload = {
        projectId,
        imageUrl: imageUrl.trim(),
        alt: alt.trim(),
        sortOrder: Math.max(0, Number(sortOrder) || 0),
      };
      await adminRequest(
        editing ? `project-images/${editing.id}` : "project-images",
        jsonBody(editing ? "PUT" : "POST", payload),
      );
      setDrawerOpen(false);
      onNotify("success", editing ? "Gallery image updated." : "Gallery image added.");
      onRefresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e8dfd3] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <select
          aria-label="Filter gallery by design"
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="min-h-10 rounded-xl border border-[#dfd6c8] bg-[#fcfaf7] px-3.5 text-sm font-medium sm:w-72"
        >
          <option value="ALL">All Designs ({images.length} images)</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <AdminButton onClick={() => openEditor(null)}>
          <Plus size={16} /> Upload Gallery Photo
        </AdminButton>
      </div>

      {loading && images.length === 0 ? (
        <SkeletonGrid count={6} cols="grid-cols-2 md:grid-cols-3 xl:grid-cols-4" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No gallery photos yet"
          description="Attach additional interior angles to any design here or directly inside the Product Editor."
          action={
            <AdminButton onClick={() => openEditor(null)}>
              <Plus size={16} /> Add Gallery Photo
            </AdminButton>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((img, idx) => (
            <article
              key={img.id}
              className="group overflow-hidden rounded-2xl border border-[#e8dfd3] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#efe8dd]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveAdminMedia(img.imageUrl)}
                  alt={img.alt}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-2.5 top-2.5 rounded-lg bg-navy/75 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                  Order #{img.sortOrder}
                </span>
                <button
                  type="button"
                  aria-label="Preview image"
                  onClick={() => setLightboxIdx(idx)}
                  className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-lg bg-white/90 text-foreground opacity-90 shadow-xs transition-all hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <Maximize2 size={14} />
                </button>
              </div>
              <div className="p-3.5">
                <div className="inline-flex items-center gap-1 rounded-md bg-[#fbf4ec] px-2 py-0.5 text-[11px] font-bold text-action">
                  <Layers size={11} />
                  <span className="truncate max-w-[180px]">
                    {img.project?.name ?? "Design"}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-muted">{img.alt}</p>
                <div className="mt-3 flex items-center justify-end gap-1.5">
                  <AdminButton
                    variant="outline"
                    size="sm"
                    onClick={() => openEditor(img)}
                  >
                    Edit
                  </AdminButton>
                  <button
                    type="button"
                    onClick={() => onDelete(img)}
                    aria-label={`Delete ${img.alt}`}
                    className="grid size-8 place-items-center rounded-lg text-muted hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <SlideDrawer
        open={drawerOpen}
        title={editing ? "Edit Gallery Image" : "Upload Gallery Photo"}
        subtitle="Additional angle photos shown in the design detail carousel"
        onClose={() => setDrawerOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <AdminButton variant="outline" onClick={() => setDrawerOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="gallery-form" disabled={saving}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Save Photo
            </AdminButton>
          </div>
        }
      >
        <form id="gallery-form" onSubmit={save} className="space-y-4">
          {error && (
            <p role="alert" className="rounded-xl bg-[#fef2f2] p-3 text-xs font-semibold text-[#b91c1c]">
              {error}
            </p>
          )}
          <div>
            <label className={adminLabelClass}>Design *</label>
            <select
              required
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className={adminInputClass}
            >
              <option value="" disabled>
                Choose design…
              </option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <MediaUploader
            label="Photo"
            value={imageUrl}
            onChange={setImageUrl}
            required
          />
          <div>
            <label className={adminLabelClass}>Alt Text / Angle Caption *</label>
            <input
              required
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="e.g. Close-up of fluted oak edge lighting"
              className={adminInputClass}
            />
          </div>
          <div>
            <label className={adminLabelClass}>Sort Order</label>
            <input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className={adminInputClass}
            />
          </div>
        </form>
      </SlideDrawer>

      <ImageLightbox
        items={lightboxItems}
        index={lightboxIdx}
        onChangeIndex={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
      />
    </div>
  );
}

/* ============================================================================
   3. BEFORE & AFTER VIEW (with Interactive Split Preview!)
============================================================================ */
function MiniBeforeAfter({
  beforeUrl,
  afterUrl,
  title,
}: {
  beforeUrl: string;
  afterUrl: string;
  title: string;
}) {
  const [pos, setPos] = useState(50);
  return (
    <div className="relative aspect-[16/10] w-full select-none overflow-hidden bg-navy">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={resolveAdminMedia(afterUrl)}
        alt={`After: ${title}`}
        className="absolute inset-0 size-full object-cover"
      />
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolveAdminMedia(beforeUrl)}
          alt={`Before: ${title}`}
          className="size-full object-cover"
        />
      </div>
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
        style={{ left: `${pos}%` }}
      >
        <div className="absolute left-1/2 top-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-navy shadow-md">
          <SplitSquareHorizontal size={13} />
        </div>
      </div>
      <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-md bg-navy/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
        Before
      </span>
      <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-md bg-accent/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
        After
      </span>
      <input
        type="range"
        min={5}
        max={95}
        value={pos}
        aria-label={`Preview ${title} split`}
        onChange={(e) => setPos(Number(e.target.value))}
        className="absolute inset-0 size-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}

export function ComparisonsView({
  items,
  loading,
  autoOpenNew = false,
  onRefresh,
  onDelete,
  onNotify,
}: {
  items: AdminComparison[];
  loading: boolean;
  autoOpenNew?: boolean;
  onRefresh: () => void;
  onDelete: (item: AdminComparison) => void;
  onNotify: NotifyFn;
}) {
  const [drawerOpen, setDrawerOpen] = useState(autoOpenNew);
  const [editing, setEditing] = useState<AdminComparison | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("wall");
  const [beforeUrl, setBeforeUrl] = useState("");
  const [afterUrl, setAfterUrl] = useState("");
  const [sameSiteVerified, setSameSiteVerified] = useState(false);
  const [published, setPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function openEditor(item: AdminComparison | null) {
    setEditing(item);
    setTitle(item?.title ?? "");
    setCategory(item?.category ?? "wall");
    setBeforeUrl(item?.beforeUrl ?? "");
    setAfterUrl(item?.afterUrl ?? "");
    setSameSiteVerified(Boolean(item?.sameSiteVerified));
    setPublished(Boolean(item?.published));
    setError("");
    setDrawerOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!beforeUrl || !afterUrl)
      return setError("Upload both Before and After photos.");
    setSaving(true);
    setError("");
    try {
      const payload = {
        title: title.trim(),
        category,
        beforeUrl: beforeUrl.trim(),
        afterUrl: afterUrl.trim(),
        sameSiteVerified,
        published,
      };
      await adminRequest(
        editing ? `comparisons/${editing.id}` : "comparisons",
        jsonBody(editing ? "PUT" : "POST", payload),
      );
      setDrawerOpen(false);
      onNotify("success", editing ? "Comparison updated." : "Comparison added.");
      onRefresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e8dfd3] bg-white p-4">
        <p className="text-xs text-muted">
          Drag the preview divider on any card to verify alignment. Only{" "}
          <strong className="text-foreground">Verified + Published</strong> pairs appear on the homepage.
        </p>
        <AdminButton onClick={() => openEditor(null)}>
          <Plus size={16} /> Add Before & After
        </AdminButton>
      </div>

      {loading && items.length === 0 ? (
        <SkeletonGrid count={4} cols="grid-cols-1 md:grid-cols-2" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={SplitSquareHorizontal}
          title="No before & after transformations yet"
          description="Showcase real same-angle site transformations for walls, ceilings, kitchens, and wardrobes."
          action={
            <AdminButton onClick={() => openEditor(null)}>
              <Plus size={16} /> Add First Transformation
            </AdminButton>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-2xl border border-[#e8dfd3] bg-white transition-all hover:shadow-md"
            >
              <MiniBeforeAfter
                beforeUrl={item.beforeUrl}
                afterUrl={item.afterUrl}
                title={item.title}
              />
              <div className="p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge tone="accent">{item.category}</StatusBadge>
                  <StatusBadge
                    tone={item.sameSiteVerified ? "success" : "warning"}
                  >
                    <ShieldCheck size={11} />
                    {item.sameSiteVerified ? "Same-Site Verified" : "Unverified"}
                  </StatusBadge>
                  <StatusBadge tone={item.published ? "success" : "neutral"} dot>
                    {item.published ? "Published" : "Draft"}
                  </StatusBadge>
                </div>
                <h3 className="mt-2 font-heading text-base font-extrabold text-foreground">
                  {item.title}
                </h3>
                <div className="mt-3 flex items-center justify-end gap-1.5">
                  <AdminButton
                    variant="outline"
                    size="sm"
                    onClick={() => openEditor(item)}
                  >
                    <Pencil size={13} /> Edit
                  </AdminButton>
                  <button
                    type="button"
                    onClick={() => onDelete(item)}
                    aria-label={`Delete ${item.title}`}
                    className="grid size-8 place-items-center rounded-lg text-muted hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <SlideDrawer
        open={drawerOpen}
        widthClass="max-w-2xl"
        title={editing ? `Edit: ${editing.title}` : "New Before & After Pair"}
        subtitle="Use two real photographs captured from the exact same angle"
        onClose={() => setDrawerOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <AdminButton variant="outline" onClick={() => setDrawerOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="comparison-form" disabled={saving}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Save Comparison
            </AdminButton>
          </div>
        }
      >
        <form id="comparison-form" onSubmit={save} className="space-y-4">
          {error && (
            <p role="alert" className="rounded-xl bg-[#fef2f2] p-3 text-xs font-semibold text-[#b91c1c]">
              {error}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={adminLabelClass}>Title *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Living Room Damp Wall → Fluted Oak"
                className={adminInputClass}
              />
            </div>
            <div>
              <label className={adminLabelClass}>Room / Work Tab *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={adminInputClass}
              >
                {["wall", "ceiling", "kitchen", "wardrobe"].map((opt) => (
                  <option key={opt} value={opt}>
                    {opt.charAt(0).toUpperCase() + opt.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <MediaUploader
              label="Before Image"
              value={beforeUrl}
              onChange={setBeforeUrl}
              required
            />
            <MediaUploader
              label="After Image"
              value={afterUrl}
              onChange={setAfterUrl}
              required
            />
          </div>

          {beforeUrl && afterUrl && (
            <div className="overflow-hidden rounded-2xl border border-[#e4dacb]">
              <MiniBeforeAfter
                beforeUrl={beforeUrl}
                afterUrl={afterUrl}
                title={title || "Live Preview"}
              />
            </div>
          )}

          <div className="space-y-2.5">
            <ToggleSwitch
              checked={sameSiteVerified}
              onChange={setSameSiteVerified}
              label="Verified Same Site & Camera Angle"
              description="Required before this pair becomes visible on the public homepage"
            />
            <ToggleSwitch
              checked={published}
              onChange={setPublished}
              label="Published"
              description="Show in the homepage Before & After showcase"
            />
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}

/* ============================================================================
   4. BANNERS & OFFERS VIEW
============================================================================ */
export function BannersView({
  banners,
  loading,
  autoOpenNew = false,
  onRefresh,
  onDelete,
  onNotify,
}: {
  banners: AdminBanner[];
  loading: boolean;
  autoOpenNew?: boolean;
  onRefresh: () => void;
  onDelete: (item: AdminBanner) => void;
  onNotify: NotifyFn;
}) {
  const [now] = useState(() => Date.now());
  const [drawerOpen, setDrawerOpen] = useState(autoOpenNew);
  const [editing, setEditing] = useState<AdminBanner | null>(null);
  const [slot, setSlot] = useState<"hero" | "offer">("hero");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [link, setLink] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [published, setPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function openEditor(item: AdminBanner | null) {
    setEditing(item);
    setSlot(item?.slot ?? "hero");
    setTitle(item?.title ?? "");
    setSubtitle(item?.subtitle ?? "");
    setImageUrl(item?.imageUrl ?? "");
    setLink(item?.link ?? "");
    setEndsAt(item?.endsAt ? item.endsAt.slice(0, 10) : "");
    setSortOrder(String(item?.sortOrder ?? 0));
    setPublished(Boolean(item?.published));
    setError("");
    setDrawerOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!imageUrl.trim()) return setError("Please upload a banner image.");
    setSaving(true);
    setError("");
    try {
      const payload = {
        slot,
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        imageUrl: imageUrl.trim(),
        link: link.trim() || null,
        endsAt: endsAt ? new Date(`${endsAt}T23:59:59.000Z`).toISOString() : null,
        sortOrder: Math.max(0, Number(sortOrder) || 0),
        published,
      };
      await adminRequest(
        editing ? `banners/${editing.id}` : "banners",
        jsonBody(editing ? "PUT" : "POST", payload),
      );
      setDrawerOpen(false);
      onNotify("success", editing ? "Banner updated." : "Banner created.");
      onRefresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e8dfd3] bg-white p-4">
        <p className="text-xs text-muted">
          Control homepage hero headlines and limited-time promotional offer strips with live expiry countdowns.
        </p>
        <AdminButton onClick={() => openEditor(null)}>
          <Plus size={16} /> Create Banner / Offer
        </AdminButton>
      </div>

      {loading && banners.length === 0 ? (
        <SkeletonGrid count={4} cols="grid-cols-1 md:grid-cols-2" />
      ) : banners.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No custom banners or offers yet"
          description="Create a hero banner override or launch a timed promotional offer with an automatic countdown."
          action={
            <AdminButton onClick={() => openEditor(null)}>
              <Plus size={16} /> Add First Banner
            </AdminButton>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {banners.map((banner) => {
            const expired =
              banner.endsAt != null && new Date(banner.endsAt).getTime() < now;
            return (
              <article
                key={banner.id}
                className="group overflow-hidden rounded-2xl border border-[#e8dfd3] bg-white transition-all hover:shadow-md"
              >
                <div className="relative aspect-[16/8] overflow-hidden bg-navy">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveAdminMedia(banner.imageUrl)}
                    alt={banner.title}
                    className="size-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/40 to-transparent" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <StatusBadge tone={banner.slot === "offer" ? "accent" : "info"}>
                      {banner.slot === "offer" ? "Offer Strip" : "Hero Banner"}
                    </StatusBadge>
                    <StatusBadge tone={banner.published ? "success" : "neutral"} dot>
                      {banner.published ? "Live" : "Draft"}
                    </StatusBadge>
                    {banner.endsAt && (
                      <StatusBadge tone={expired ? "danger" : "warning"}>
                        <Clock size={10} />
                        {expired ? "Expired" : `Ends ${formatDate(banner.endsAt)}`}
                      </StatusBadge>
                    )}
                  </div>
                  <div className="absolute inset-x-4 bottom-3 text-white">
                    <h3 className="font-display text-lg font-semibold leading-snug">
                      {banner.title}
                    </h3>
                    {banner.subtitle && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-white/80">
                        {banner.subtitle}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 bg-[#fcfaf7] px-4 py-2.5">
                  <span className="truncate text-xs text-muted">
                    {banner.link ? (
                      <span className="inline-flex items-center gap-1">
                        <ExternalLink size={11} /> {banner.link}
                      </span>
                    ) : (
                      `Order #${banner.sortOrder}`
                    )}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <AdminButton
                      variant="outline"
                      size="sm"
                      onClick={() => openEditor(banner)}
                    >
                      <Pencil size={13} /> Edit
                    </AdminButton>
                    <button
                      type="button"
                      onClick={() => onDelete(banner)}
                      aria-label={`Delete ${banner.title}`}
                      className="grid size-8 place-items-center rounded-lg text-muted hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <SlideDrawer
        open={drawerOpen}
        title={editing ? "Edit Banner / Offer" : "Create Banner / Offer"}
        subtitle="Published offers require a future expiry date for the live countdown"
        onClose={() => setDrawerOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <AdminButton variant="outline" onClick={() => setDrawerOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="banner-form" disabled={saving}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Save Banner
            </AdminButton>
          </div>
        }
      >
        <form id="banner-form" onSubmit={save} className="space-y-4">
          {error && (
            <p role="alert" className="rounded-xl bg-[#fef2f2] p-3 text-xs font-semibold text-[#b91c1c]">
              {error}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            {(["hero", "offer"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSlot(opt)}
                className={`rounded-xl border p-3 text-left transition-all ${
                  slot === opt
                    ? "border-action bg-[#fffaf5] ring-2 ring-action/15"
                    : "border-[#e4dacb] bg-white hover:bg-[#fcfaf7]"
                }`}
              >
                <div className="text-sm font-bold text-foreground">
                  {opt === "hero" ? "Hero Banner" : "Offer Strip"}
                </div>
                <div className="text-[11px] text-muted">
                  {opt === "hero"
                    ? "Main homepage headline"
                    : "Countdown promo banner"}
                </div>
              </button>
            ))}
          </div>
          <div>
            <label className={adminLabelClass}>Headline / Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={adminInputClass}
            />
          </div>
          <div>
            <label className={adminLabelClass}>Subtitle</label>
            <textarea
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className={adminInputClass}
            />
          </div>
          <MediaUploader
            label="Banner Image"
            value={imageUrl}
            onChange={setImageUrl}
            required
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={adminLabelClass}>Destination URL</label>
              <input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="/quote or /designs"
                className={adminInputClass}
              />
            </div>
            <div>
              <label className={adminLabelClass}>
                Expires At {slot === "offer" && <span className="text-action">*</span>}
              </label>
              <input
                type="date"
                required={slot === "offer" && published}
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                className={adminInputClass}
              />
            </div>
          </div>
          <div>
            <label className={adminLabelClass}>Sort Order</label>
            <input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className={adminInputClass}
            />
          </div>
          <ToggleSwitch
            checked={published}
            onChange={setPublished}
            label="Published"
            description="Activate on the storefront homepage"
          />
        </form>
      </SlideDrawer>
    </div>
  );
}

/* ============================================================================
   5. REVIEWS VIEW (with Interactive 5-Star Picker!)
============================================================================ */
export function ReviewsView({
  reviews,
  loading,
  autoOpenNew = false,
  onRefresh,
  onDelete,
  onNotify,
}: {
  reviews: AdminReview[];
  loading: boolean;
  autoOpenNew?: boolean;
  onRefresh: () => void;
  onDelete: (item: AdminReview) => void;
  onNotify: NotifyFn;
}) {
  const [drawerOpen, setDrawerOpen] = useState(autoOpenNew);
  const [editing, setEditing] = useState<AdminReview | null>(null);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverStar, setHoverStar] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [reviewedAt, setReviewedAt] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [verified, setVerified] = useState(false);
  const [published, setPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function openEditor(item: AdminReview | null) {
    setEditing(item);
    setName(item?.name ?? "");
    setCity(item?.city ?? "");
    setRating(item?.rating ?? 5);
    setText(item?.text ?? "");
    setImageUrl(item?.imageUrl ?? "");
    setReviewedAt(
      item?.reviewedAt
        ? item.reviewedAt.slice(0, 10)
        : new Date().toISOString().slice(0, 10),
    );
    setVerified(Boolean(item?.verified));
    setPublished(Boolean(item?.published));
    setError("");
    setDrawerOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        name: name.trim(),
        city: city.trim(),
        rating,
        text: text.trim(),
        imageUrl: imageUrl.trim() || null,
        reviewedAt: new Date(`${reviewedAt}T12:00:00.000Z`).toISOString(),
        verified,
        published,
      };
      await adminRequest(
        editing ? `reviews/${editing.id}` : "reviews",
        jsonBody(editing ? "PUT" : "POST", payload),
      );
      setDrawerOpen(false);
      onNotify("success", editing ? "Review updated." : "Review added.");
      onRefresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e8dfd3] bg-white p-4">
        <p className="text-xs text-muted">
          Only real customer reviews marked both{" "}
          <strong className="text-foreground">Verified + Published</strong> appear in “Their Words, Our Pride”.
        </p>
        <AdminButton onClick={() => openEditor(null)}>
          <Plus size={16} /> Add Customer Review
        </AdminButton>
      </div>

      {loading && reviews.length === 0 ? (
        <SkeletonGrid count={4} />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No customer reviews yet"
          description="Add verified testimonials with project photos from completed PVC interior installations."
          action={
            <AdminButton onClick={() => openEditor(null)}>
              <Plus size={16} /> Add First Review
            </AdminButton>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="flex flex-col rounded-2xl border border-[#e8dfd3] bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {rev.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={resolveAdminMedia(rev.imageUrl)}
                      alt={rev.name}
                      className="size-12 rounded-xl object-cover ring-1 ring-[#e6ddd0]"
                    />
                  ) : (
                    <div className="grid size-12 place-items-center rounded-xl bg-[#fbf4ec] font-heading text-sm font-extrabold text-action">
                      {getInitials(rev.name)}
                    </div>
                  )}
                  <div>
                    <h3 className="font-heading text-sm font-extrabold text-foreground">
                      {rev.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <span className="inline-flex items-center gap-0.5">
                        <MapPin size={11} /> {rev.city}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Calendar size={11} /> {formatDate(rev.reviewedAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-0.5 text-[#e68a00]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={15}
                    className={
                      i < rev.rating
                        ? "fill-[#f59e0b] text-[#f59e0b]"
                        : "text-[#e2d8c9]"
                    }
                  />
                ))}
              </div>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-foreground/90">
                “{rev.text}”
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#efe7dc] pt-3">
                <div className="flex items-center gap-1.5">
                  <StatusBadge tone={rev.verified ? "success" : "warning"}>
                    {rev.verified ? "Verified" : "Unverified"}
                  </StatusBadge>
                  <StatusBadge tone={rev.published ? "success" : "neutral"} dot>
                    {rev.published ? "Live" : "Draft"}
                  </StatusBadge>
                </div>
                <div className="flex items-center gap-1">
                  <AdminButton
                    variant="outline"
                    size="sm"
                    onClick={() => openEditor(rev)}
                  >
                    Edit
                  </AdminButton>
                  <button
                    type="button"
                    onClick={() => onDelete(rev)}
                    aria-label={`Delete review by ${rev.name}`}
                    className="grid size-8 place-items-center rounded-lg text-muted hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <SlideDrawer
        open={drawerOpen}
        title={editing ? `Edit Review · ${editing.name}` : "Add Customer Review"}
        subtitle="Verified real reviews build trust on the homepage and reviews page"
        onClose={() => setDrawerOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <AdminButton variant="outline" onClick={() => setDrawerOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="review-form" disabled={saving}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Save Review
            </AdminButton>
          </div>
        }
      >
        <form id="review-form" onSubmit={save} className="space-y-4">
          {error && (
            <p role="alert" className="rounded-xl bg-[#fef2f2] p-3 text-xs font-semibold text-[#b91c1c]">
              {error}
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={adminLabelClass}>Customer Name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={adminInputClass}
              />
            </div>
            <div>
              <label className={adminLabelClass}>City *</label>
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={adminInputClass}
              />
            </div>
          </div>
          <div>
            <span className={adminLabelClass}>Star Rating *</span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= (hoverStar ?? rating);
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverStar(star)}
                    onMouseLeave={() => setHoverStar(null)}
                    onClick={() => setRating(star)}
                    aria-label={`${star} stars`}
                    className="rounded-lg p-1.5 transition-transform hover:scale-110"
                  >
                    <Star
                      size={24}
                      className={
                        active
                          ? "fill-[#f59e0b] text-[#f59e0b]"
                          : "text-[#d9cfc0]"
                      }
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-xs font-bold text-muted">
                {rating} / 5
              </span>
            </div>
          </div>
          <div>
            <label className={adminLabelClass}>Review Date *</label>
            <input
              type="date"
              required
              value={reviewedAt}
              onChange={(e) => setReviewedAt(e.target.value)}
              className={adminInputClass}
            />
          </div>
          <div>
            <label className={adminLabelClass}>Review Text *</label>
            <textarea
              required
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className={adminInputClass}
            />
          </div>
          <MediaUploader
            label="Project / Customer Photo (Optional)"
            value={imageUrl}
            onChange={setImageUrl}
          />
          <ToggleSwitch
            checked={verified}
            onChange={setVerified}
            label="Verified Real Customer Review"
            description="Confirm this testimonial came from a real completed job"
          />
          <ToggleSwitch
            checked={published}
            onChange={setPublished}
            label="Published"
            description="Display publicly on the storefront"
          />
        </form>
      </SlideDrawer>
    </div>
  );
}

/* ============================================================================
   6. FAQs VIEW
============================================================================ */
export function FaqsView({
  faqs,
  loading,
  autoOpenNew = false,
  onRefresh,
  onDelete,
  onNotify,
}: {
  faqs: AdminFaq[];
  loading: boolean;
  autoOpenNew?: boolean;
  onRefresh: () => void;
  onDelete: (item: AdminFaq) => void;
  onNotify: NotifyFn;
}) {
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(autoOpenNew);
  const [editing, setEditing] = useState<AdminFaq | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sortOrder, setSortOrder] = useState(() => String(faqs.length));
  const [verified, setVerified] = useState(false);
  const [published, setPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [quickBusyId, setQuickBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  function openEditor(item: AdminFaq | null) {
    setEditing(item);
    setQuestion(item?.question ?? "");
    setAnswer(item?.answer ?? "");
    setSortOrder(String(item?.sortOrder ?? faqs.length));
    setVerified(Boolean(item?.verified));
    setPublished(Boolean(item?.published));
    setError("");
    setDrawerOpen(true);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter((f) =>
      `${f.question} ${f.answer}`.toLowerCase().includes(q),
    );
  }, [faqs, query]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        question: question.trim(),
        answer: answer.trim(),
        sortOrder: Math.max(0, Number(sortOrder) || 0),
        verified,
        published,
      };
      await adminRequest(
        editing ? `faqs/${editing.id}` : "faqs",
        jsonBody(editing ? "PUT" : "POST", payload),
      );
      setDrawerOpen(false);
      onNotify("success", editing ? "FAQ updated." : "FAQ created.");
      onRefresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function quickVerifyAndPublish(faq: AdminFaq) {
    setQuickBusyId(faq.id);
    try {
      const cleanAnswer = faq.answer.replace(/^TO VERIFY\s*[—–-]\s*/i, "");
      await adminRequest(
        `faqs/${faq.id}`,
        jsonBody("PUT", {
          question: faq.question,
          answer: cleanAnswer,
          sortOrder: faq.sortOrder,
          verified: true,
          published: true,
        }),
      );
      onNotify("success", "FAQ verified and published.");
      onRefresh();
    } catch (err) {
      onNotify("error", errorMessage(err));
    } finally {
      setQuickBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e8dfd3] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a9083]"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search FAQs…"
            className="w-full rounded-xl border border-[#dfd6c8] bg-[#fcfaf7] py-2 pl-9 pr-3 text-sm focus:border-action focus:bg-white focus:outline-none"
          />
        </div>
        <AdminButton onClick={() => openEditor(null)}>
          <Plus size={16} /> Add FAQ
        </AdminButton>
      </div>

      {loading && faqs.length === 0 ? (
        <SkeletonGrid count={4} cols="grid-cols-1" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={HelpCircle}
          title="No FAQs found"
          description="Answer common customer questions about PVC durability, moisture resistance, warranty, and installation."
          action={
            <AdminButton onClick={() => openEditor(null)}>
              <Plus size={16} /> Add First FAQ
            </AdminButton>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((faq) => {
            const open = expandedId === faq.id;
            const needsVerify =
              !faq.verified || /^TO VERIFY/i.test(faq.answer.trim());
            return (
              <article
                key={faq.id}
                className="overflow-hidden rounded-2xl border border-[#e8dfd3] bg-white transition-all hover:border-[#d9c7b2]"
              >
                <div className="flex items-start gap-3 p-4">
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-[#f6efe5] text-xs font-extrabold text-action">
                    {faq.sortOrder + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => setExpandedId(open ? null : faq.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <h3 className="font-heading text-sm font-extrabold text-foreground sm:text-base">
                      {faq.question}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {needsVerify ? (
                        <StatusBadge tone="warning">
                          <AlertTriangle size={10} /> Needs Verification
                        </StatusBadge>
                      ) : (
                        <StatusBadge tone="success">
                          <CheckCircle2 size={10} /> Verified
                        </StatusBadge>
                      )}
                      <StatusBadge tone={faq.published ? "success" : "neutral"} dot>
                        {faq.published ? "Published" : "Draft"}
                      </StatusBadge>
                    </div>
                  </button>
                  <div className="flex shrink-0 items-center gap-1">
                    {(!faq.verified || !faq.published) && (
                      <AdminButton
                        variant="ghost"
                        size="sm"
                        disabled={quickBusyId === faq.id}
                        onClick={() => void quickVerifyAndPublish(faq)}
                        className="hidden sm:inline-flex !text-[#1e7a41] hover:!bg-[#edf9f1]"
                      >
                        {quickBusyId === faq.id ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={13} />
                        )}
                        Verify & Publish
                      </AdminButton>
                    )}
                    <AdminButton
                      variant="outline"
                      size="sm"
                      onClick={() => openEditor(faq)}
                    >
                      Edit
                    </AdminButton>
                    <button
                      type="button"
                      onClick={() => onDelete(faq)}
                      aria-label={`Delete FAQ ${faq.question}`}
                      className="grid size-8 place-items-center rounded-lg text-muted hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                    >
                      <Trash2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(open ? null : faq.id)}
                      aria-label="Toggle answer preview"
                      className="grid size-8 place-items-center rounded-lg text-muted hover:bg-[#f5efe6]"
                    >
                      <ChevronDown
                        size={16}
                        className={`transition-transform duration-200 ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden border-t border-[#f1eae0] bg-[#fcfaf7]"
                    >
                      <p className="px-4 py-3.5 pl-14 text-sm leading-relaxed text-foreground/85">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </article>
            );
          })}
        </div>
      )}

      <SlideDrawer
        open={drawerOpen}
        title={editing ? "Edit FAQ" : "Add FAQ"}
        subtitle="Verify business details before publishing an FAQ live"
        onClose={() => setDrawerOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <AdminButton variant="outline" onClick={() => setDrawerOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="faq-form" disabled={saving}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Save FAQ
            </AdminButton>
          </div>
        }
      >
        <form id="faq-form" onSubmit={save} className="space-y-4">
          {error && (
            <p role="alert" className="rounded-xl bg-[#fef2f2] p-3 text-xs font-semibold text-[#b91c1c]">
              {error}
            </p>
          )}
          <div>
            <label className={adminLabelClass}>Question *</label>
            <input
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className={adminInputClass}
            />
          </div>
          <div>
            <label className={adminLabelClass}>Answer *</label>
            <textarea
              required
              rows={5}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className={adminInputClass}
            />
          </div>
          <div>
            <label className={adminLabelClass}>Sort Order</label>
            <input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className={adminInputClass}
            />
          </div>
          <ToggleSwitch
            checked={verified}
            onChange={setVerified}
            label="Answer Verified"
            description="Confirm pricing, warranty, and material claims are accurate"
          />
          <ToggleSwitch
            checked={published}
            onChange={setPublished}
            label="Published"
            description="Show in the public FAQ accordion"
          />
        </form>
      </SlideDrawer>
    </div>
  );
}

/* ============================================================================
   7. SITE SETTINGS VIEW (Visual Brand Video + Material Logos Manager!)
============================================================================ */
type LogoItem = { name: string; url: string };

function SettingsEditor({
  videoSetting,
  logosSetting,
  onRefresh,
  onNotify,
}: {
  videoSetting: AdminSetting | undefined;
  logosSetting: AdminSetting | undefined;
  onRefresh: () => void;
  onNotify: NotifyFn;
}) {
  const [videoUrl, setVideoUrl] = useState(() =>
    typeof videoSetting?.value === "string" ? videoSetting.value : "",
  );
  const [logos, setLogos] = useState<LogoItem[]>(() =>
    Array.isArray(logosSetting?.value)
      ? logosSetting.value.filter(
          (item): item is LogoItem =>
            Boolean(
              item &&
                typeof item.name === "string" &&
                typeof item.url === "string",
            ),
        )
      : [],
  );
  const [newLogoName, setNewLogoName] = useState("");
  const [newLogoUrl, setNewLogoUrl] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [savingVideo, setSavingVideo] = useState(false);
  const [savingLogos, setSavingLogos] = useState(false);

  async function saveVideo() {
    setSavingVideo(true);
    try {
      if (!videoUrl.trim()) {
        if (videoSetting) {
          await adminRequest(`settings/${videoSetting.id}`, { method: "DELETE" });
          onNotify("success", "Custom brand video removed (using default).");
        }
      } else {
        await adminRequest(
          videoSetting ? `settings/${videoSetting.id}` : "settings",
          jsonBody(videoSetting ? "PUT" : "POST", {
            key: "videoUrl",
            value: videoUrl.trim(),
          }),
        );
        onNotify("success", "Brand video setting saved.");
      }
      onRefresh();
    } catch (err) {
      onNotify("error", errorMessage(err));
    } finally {
      setSavingVideo(false);
    }
  }

  async function saveLogos(nextLogos: LogoItem[]) {
    setSavingLogos(true);
    try {
      await adminRequest(
        logosSetting ? `settings/${logosSetting.id}` : "settings",
        jsonBody(logosSetting ? "PUT" : "POST", {
          key: "materialLogos",
          value: nextLogos,
        }),
      );
      onNotify("success", "Material supplier logos saved.");
      onRefresh();
    } catch (err) {
      onNotify("error", errorMessage(err));
    } finally {
      setSavingLogos(false);
    }
  }

  function addLogo() {
    if (!newLogoName.trim() || !newLogoUrl.trim()) {
      onNotify("error", "Enter both a supplier name and logo image.");
      return;
    }
    const next = [...logos, { name: newLogoName.trim(), url: newLogoUrl.trim() }];
    setLogos(next);
    setNewLogoName("");
    setNewLogoUrl("");
    void saveLogos(next);
  }

  function removeLogo(idx: number) {
    const next = logos.filter((_, i) => i !== idx);
    setLogos(next);
    void saveLogos(next);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Brand Video Card */}
      <section className="rounded-2xl border border-[#e8dfd3] bg-white p-6 lg:col-span-5">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-[#fff4ec] text-action">
            <Film size={20} />
          </div>
          <div>
            <h3 className="font-heading text-base font-extrabold text-foreground">
              Homepage Brand Video
            </h3>
            <p className="text-xs text-muted">
              Overrides the wide autoplay video banner on the homepage
            </p>
          </div>
        </div>

        <div className="mt-5">
          <MediaUploader
            label="Brand Walkthrough Video"
            value={videoUrl}
            onChange={setVideoUrl}
            kind="video"
            helperText="Upload an MP4/WebM clip (up to 40 MB) or paste a hosted video URL."
          />
        </div>

        <div className="mt-5 flex justify-end">
          <AdminButton onClick={() => void saveVideo()} disabled={savingVideo}>
            {savingVideo ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}
            Save Brand Video
          </AdminButton>
        </div>
      </section>

      {/* Material Supplier Logos Card */}
      <section className="rounded-2xl border border-[#e8dfd3] bg-white p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-base font-extrabold text-foreground">
              Materials We Trust — Supplier Logos
            </h3>
            <p className="text-xs text-muted">
              Displayed in the auto-scrolling ticker on the homepage (max 24 logos)
            </p>
          </div>
          <StatusBadge tone="neutral">{logos.length} / 24 logos</StatusBadge>
        </div>

        {/* Add Logo Row */}
        <div className="mt-5 rounded-2xl border border-[#ece3d6] bg-[#fcfaf7] p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={adminLabelClass}>Supplier / Brand Name</label>
              <input
                value={newLogoName}
                onChange={(e) => setNewLogoName(e.target.value)}
                placeholder="e.g. Greenply / Merino / Centuryply"
                className={adminInputClass}
              />
            </div>
            <div>
              <label className={adminLabelClass}>Logo Image</label>
              <div className="flex items-center gap-2">
                <input
                  value={newLogoUrl}
                  onChange={(e) => setNewLogoUrl(e.target.value)}
                  placeholder="/uploads/… or upload"
                  className={adminInputClass}
                />
                <label className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#dfd6c8] bg-white px-3 text-xs font-bold text-action hover:bg-[#fbf4ec]">
                  {uploadingLogo ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <UploadCloud size={14} />
                  )}
                  Upload
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingLogo(true);
                      try {
                        const url = await uploadAdminImage(file);
                        setNewLogoUrl(url);
                      } catch (err) {
                        onNotify("error", errorMessage(err));
                      } finally {
                        setUploadingLogo(false);
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <AdminButton
              size="sm"
              disabled={savingLogos || logos.length >= 24}
              onClick={addLogo}
            >
              <Plus size={14} /> Add Supplier Logo
            </AdminButton>
          </div>
        </div>

        {/* Logos List */}
        {logos.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[#dcd2c3] py-8 text-center text-xs text-muted">
            No supplier logos added yet. The “Materials We Trust” ticker remains hidden until logos are provided.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {logos.map((logo, idx) => (
              <div
                key={`${logo.name}-${idx}`}
                className="group relative flex flex-col items-center rounded-xl border border-[#e8dfd3] bg-white p-3.5 text-center transition-all hover:border-[#d5c2ab] hover:shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => removeLogo(idx)}
                  aria-label={`Remove ${logo.name}`}
                  className="absolute right-2 top-2 grid size-6 place-items-center rounded-md text-muted opacity-80 hover:bg-[#fef2f2] hover:text-[#b91c1c] sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <X size={13} />
                </button>
                <div className="flex h-12 w-full items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveAdminMedia(logo.url)}
                    alt={logo.name}
                    className="max-h-10 max-w-full object-contain"
                  />
                </div>
                <span className="mt-2 truncate w-full text-xs font-bold text-foreground">
                  {logo.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function SettingsView({
  settings,
  loading,
  onRefresh,
  onNotify,
}: {
  settings: AdminSetting[];
  loading: boolean;
  onRefresh: () => void;
  onNotify: NotifyFn;
}) {
  if (loading && settings.length === 0) {
    return <SkeletonGrid count={2} cols="grid-cols-1 lg:grid-cols-2" />;
  }
  const videoSetting = settings.find((s) => s.key === "videoUrl");
  const logosSetting = settings.find((s) => s.key === "materialLogos");
  const settingsKey = settings
    .map((s) => `${s.id}:${JSON.stringify(s.value)}`)
    .join("|");
  return (
    <SettingsEditor
      key={settingsKey || "empty"}
      videoSetting={videoSetting}
      logosSetting={logosSetting}
      onRefresh={onRefresh}
      onNotify={onNotify}
    />
  );
}
