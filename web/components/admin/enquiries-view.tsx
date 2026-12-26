"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Calendar,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  Layers,
  Loader2,
  MapPin,
  Maximize2,
  MessageCircle,
  MessageSquareQuote,
  Phone,
  Ruler,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ENQUIRY_STATUS_META,
  STATUS_OPTIONS,
  enquiryPhotoUrl,
  formatDateTime,
  formatRelativeTime,
  getInitials,
  type AdminEnquiry,
  type EnquiryStatus,
} from "./types";
import {
  CopyButton,
  EmptyState,
  ImageLightbox,
  SkeletonGrid,
} from "./ui-primitives";

export function EnquiriesView({
  enquiries,
  loading,
  initialFilter = "ALL",
  onUpdateStatus,
  onDelete,
}: {
  enquiries: AdminEnquiry[];
  loading: boolean;
  initialFilter?: EnquiryStatus | "ALL";
  onUpdateStatus: (id: string, status: EnquiryStatus) => Promise<void>;
  onDelete: (enquiry: AdminEnquiry) => void;
}) {
  const [filter, setFilter] = useState<EnquiryStatus | "ALL">(initialFilter);
  const [query, setQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{
    items: { src: string; alt: string }[];
    index: number;
  } | null>(null);

  const counts = useMemo(() => {
    const map: Record<EnquiryStatus | "ALL", number> = {
      ALL: enquiries.length,
      NEW: 0,
      CONTACTED: 0,
      QUOTED: 0,
      CLOSED: 0,
    };
    for (const item of enquiries) {
      map[item.status] = (map[item.status] ?? 0) + 1;
    }
    return map;
  }, [enquiries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enquiries.filter((row) => {
      if (filter !== "ALL" && row.status !== filter) return false;
      if (!q) return true;
      return [
        row.name,
        row.phone,
        row.city,
        row.workType,
        row.area ?? "",
        row.project ?? "",
        row.message ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [enquiries, filter, query]);

  async function handleStatusChange(id: string, next: EnquiryStatus) {
    setUpdatingId(id);
    try {
      await onUpdateStatus(id, next);
    } finally {
      setUpdatingId(null);
    }
  }

  function whatsappHref(phone: string, name: string, workType: string) {
    const digits = phone.replace(/\D/g, "");
    const normalized = digits.length === 10 ? `91${digits}` : digits;
    const text = encodeURIComponent(
      `Hi ${name}, thank you for contacting Forma PVC Studio regarding ${workType}. How can we help with your measurements and finish options?`,
    );
    return `https://wa.me/${normalized}?text=${text}`;
  }

  return (
    <div className="space-y-5">
      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e8dfd3] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter enquiries by status"
        >
          {(["ALL", ...STATUS_OPTIONS] as const).map((status) => {
            const active = filter === status;
            const meta = status === "ALL" ? null : ENQUIRY_STATUS_META[status];
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(status)}
                className={`relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  active
                    ? "text-white"
                    : "text-[#5c554b] hover:bg-[#f5efe6] hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="enquiry-status-pill"
                    transition={{ type: "spring", stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-navy"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {meta && !active && (
                    <span className={`size-2 rounded-full ${meta.dot}`} />
                  )}
                  {status === "ALL" ? "All Leads" : meta?.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#efe8dd] text-foreground"
                    }`}
                  >
                    {counts[status]}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a9083]"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, phone, city, work…"
            className="w-full rounded-xl border border-[#dfd6c8] bg-[#fcfaf7] py-2 pl-9 pr-8 text-sm text-foreground placeholder:text-[#9a9083] transition-colors focus:border-action focus:bg-white focus:outline-none focus:ring-2 focus:ring-action/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-foreground"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      {!loading && enquiries.length > 0 && (
        <div className="flex items-center justify-between px-1 text-xs font-semibold text-muted">
          <span>
            Showing <strong className="text-foreground">{filtered.length}</strong>{" "}
            of {enquiries.length} customer enquir
            {enquiries.length === 1 ? "y" : "ies"}
          </span>
          {(filter !== "ALL" || query) && (
            <button
              type="button"
              onClick={() => {
                setFilter("ALL");
                setQuery("");
              }}
              className="text-action hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {/* Cards Grid */}
      {loading && enquiries.length === 0 ? (
        <SkeletonGrid count={4} cols="grid-cols-1 md:grid-cols-2" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={
            enquiries.length === 0
              ? "No enquiries yet"
              : "No matching enquiries"
          }
          description={
            enquiries.length === 0
              ? "When visitors submit the Get Free Quote or Contact form, their details and site photos appear here."
              : "Try clearing your search query or switching to another status filter."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((row) => {
              const meta = ENQUIRY_STATUS_META[row.status];
              const photos = Array.isArray(row.photos) ? row.photos : [];
              const photoItems = photos.map((file, idx) => ({
                src: enquiryPhotoUrl(row.id, file),
                alt: `${row.name} — Site photo ${idx + 1}`,
              }));
              const isUpdating = updatingId === row.id;

              return (
                <motion.article
                  key={row.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.2 }}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#e8dfd3] bg-white shadow-[0_2px_10px_-4px_rgba(20,32,43,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d8c7b2] hover:shadow-[0_14px_32px_-16px_rgba(20,32,43,0.16)]"
                >
                  {/* Colored top/left status bar */}
                  <div className={`h-1 w-full ${meta.bar}`} />

                  <div className="flex flex-1 flex-col p-5">
                    {/* Lead Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#fbf4ec] to-[#f1e1ce] font-heading text-sm font-extrabold text-action ring-1 ring-[#ead4bd]">
                          {getInitials(row.name)}
                        </div>
                        <div className="min-w-0">
                          <h2 className="truncate font-heading text-base font-extrabold text-foreground">
                            {row.name}
                          </h2>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
                            <span className="inline-flex items-center gap-1 font-medium text-foreground/80">
                              <MapPin size={12} className="text-action" />
                              {row.city}
                            </span>
                            <span
                              title={formatDateTime(row.createdAt)}
                              className="inline-flex items-center gap-1"
                            >
                              <Calendar size={11} />
                              {formatRelativeTime(row.createdAt)} ·{" "}
                              {formatDateTime(row.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${meta.bg} ${meta.text} ${meta.border}`}
                      >
                        <span className={`size-1.5 rounded-full ${meta.dot}`} />
                        {meta.label}
                      </span>
                    </div>

                    {/* Quick Contact Strip */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#efe7dc] bg-[#fcfaf7] px-3 py-2.5">
                      <a
                        href={`tel:${row.phone}`}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground transition-colors hover:text-action"
                      >
                        <Phone size={14} className="text-action" />
                        {row.phone}
                      </a>
                      <div className="ml-auto flex items-center gap-1">
                        <CopyButton value={row.phone} label="Copy" />
                        <a
                          href={`tel:${row.phone}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-foreground ring-1 ring-[#e4dacb] transition-colors hover:bg-[#f6efe5]"
                        >
                          <Phone size={12} /> Call
                        </a>
                        <a
                          href={whatsappHref(row.phone, row.name, row.workType)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#edf9f1] px-2.5 py-1 text-xs font-semibold text-[#16733b] ring-1 ring-[#bce8cb] transition-colors hover:bg-[#dcf5e4]"
                        >
                          <MessageCircle size={12} /> WhatsApp
                        </a>
                      </div>
                    </div>

                    {/* Work Scope Badges */}
                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#fbf4ec] px-2.5 py-1 text-xs font-bold text-action ring-1 ring-[#f0d8c2]">
                        <Layers size={12} />
                        {row.workType}
                      </span>
                      {row.area && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5f2ed] px-2.5 py-1 text-xs font-semibold text-foreground ring-1 ring-[#e6dfd5]">
                          <Ruler size={12} className="text-muted" />
                          {row.area}
                        </span>
                      )}
                      {row.project && (
                        <Link
                          href={`/design/${encodeURIComponent(row.project)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#eef5ff] px-2.5 py-1 text-xs font-semibold text-[#1d4ed8] ring-1 ring-[#cfe0fe] transition-colors hover:bg-[#e0edff]"
                        >
                          Design: {row.project}
                          <ExternalLink size={11} />
                        </Link>
                      )}
                    </div>

                    {/* Customer Note */}
                    {row.message && (
                      <div className="mt-3.5 rounded-xl border border-[#efe7dc] bg-[#faf7f2] p-3.5">
                        <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                          <MessageSquareQuote size={12} className="text-action" />
                          Customer Requirement
                        </div>
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                          {row.message}
                        </p>
                      </div>
                    )}

                    {/* Attached Site Photos */}
                    {photos.length > 0 && (
                      <div className="mt-4">
                        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                          <ImageIcon size={12} className="text-action" />
                          Attached Site Photos ({photos.length})
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                          {photoItems.map((photo, index) => (
                            <div
                              key={photo.src}
                              className="group/photo flex flex-col items-center gap-1"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setLightbox({ items: photoItems, index })
                                }
                                className="relative size-20 overflow-hidden rounded-xl border border-[#e4dacb] bg-[#f3ede4] transition-all duration-200 hover:border-action hover:shadow-md"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={photo.src}
                                  alt={photo.alt}
                                  className="size-full object-cover transition-transform duration-300 group-hover/photo:scale-110"
                                />
                                <span className="absolute inset-0 grid place-items-center bg-navy/0 text-white opacity-0 transition-all group-hover/photo:bg-navy/45 group-hover/photo:opacity-100">
                                  <Maximize2 size={15} />
                                </span>
                              </button>
                              <a
                                href={photo.src}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] font-bold text-action hover:underline"
                              >
                                Photo {index + 1}
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Status Workflow & Delete */}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#efe7dc] bg-[#fcfaf7] px-5 py-3">
                    <label className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-muted">
                      <span>Status</span>
                      <div className="relative">
                        <select
                          aria-label="Status"
                          disabled={isUpdating}
                          value={row.status}
                          onChange={(e) =>
                            void handleStatusChange(
                              row.id,
                              e.target.value as EnquiryStatus,
                            )
                          }
                          className={`min-h-9 cursor-pointer rounded-xl border px-3 pr-8 text-xs font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-action/20 ${meta.bg} ${meta.text} ${meta.border}`}
                        >
                          {STATUS_OPTIONS.map((option) => (
                            <option
                              key={option}
                              value={option}
                              className="bg-white text-foreground"
                            >
                              {option}
                            </option>
                          ))}
                        </select>
                        {isUpdating && (
                          <Loader2
                            size={13}
                            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 animate-spin text-action"
                          />
                        )}
                      </div>
                    </label>

                    <button
                      type="button"
                      onClick={() => onDelete(row)}
                      className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#8c8274] transition-colors hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <ImageLightbox
        items={lightbox?.items ?? []}
        index={lightbox?.index ?? null}
        onChangeIndex={(next) =>
          setLightbox((prev) => (prev ? { ...prev, index: next } : null))
        }
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}
