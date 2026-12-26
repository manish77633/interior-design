"use client";

import { motion } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Film,
  FolderKanban,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  Layers,
  MapPin,
  Megaphone,
  MessageSquareText,
  Plus,
  Sparkles,
  SplitSquareHorizontal,
  Star,
} from "lucide-react";
import Link from "next/link";
import {
  ENQUIRY_STATUS_META,
  STATUS_OPTIONS,
  formatINR,
  formatRelativeTime,
  getInitials,
  resolveAdminMedia,
  type AdminSection,
  type DashboardData,
  type EnquiryStatus,
} from "./types";
import { AdminButton, EmptyState, StatusBadge } from "./ui-primitives";

export function DashboardView({
  stats,
  email,
  loading,
  onNavigate,
  onCreateDesign,
}: {
  stats: DashboardData | null;
  email: string;
  loading: boolean;
  onNavigate: (section: AdminSection, filter?: EnquiryStatus) => void;
  onCreateDesign: () => void;
}) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const byStatus = stats?.enquiriesByStatus ?? {
    NEW: stats?.newEnquiries ?? 0,
    CONTACTED: 0,
    QUOTED: 0,
    CLOSED: 0,
  };
  const totalEnq = Math.max(stats?.enquiries ?? 0, 1);

  const kpis = [
    {
      key: "designs",
      label: "Designs",
      value: stats?.designs,
      sub:
        stats?.publishedDesigns != null
          ? `${stats.publishedDesigns} published · ${stats.featuredDesigns ?? 0} featured`
          : "Catalog designs",
      icon: Layers,
      iconBg: "bg-[#fff4ec] text-action",
      action: () => onNavigate("projects"),
    },
    {
      key: "categories",
      label: "Categories",
      value: stats?.categories,
      sub:
        stats?.publishedCategories != null
          ? `${stats.publishedCategories} active on site`
          : "Interior categories",
      icon: FolderKanban,
      iconBg: "bg-[#f4efe7] text-navy",
      action: () => onNavigate("categories"),
    },
    {
      key: "newEnquiries",
      label: "New enquiries",
      value: stats?.newEnquiries,
      sub:
        (stats?.newEnquiries ?? 0) > 0
          ? "Awaiting first response"
          : "All caught up!",
      icon: Sparkles,
      highlight: (stats?.newEnquiries ?? 0) > 0,
      iconBg:
        (stats?.newEnquiries ?? 0) > 0
          ? "bg-accent text-white"
          : "bg-[#edf9f1] text-success",
      action: () => onNavigate("enquiries", "NEW"),
    },
    {
      key: "enquiries",
      label: "Total enquiries",
      value: stats?.enquiries,
      sub: `${byStatus.QUOTED} quoted · ${byStatus.CLOSED} closed`,
      icon: Inbox,
      iconBg: "bg-[#eef5ff] text-[#1d4ed8]",
      action: () => onNavigate("enquiries"),
    },
  ];

  const readiness = [
    {
      section: "reviews" as AdminSection,
      label: "Verified Reviews",
      live: stats?.publishedReviews ?? 0,
      total: stats?.reviews ?? 0,
      icon: Star,
    },
    {
      section: "comparisons" as AdminSection,
      label: "Before & After",
      live: stats?.publishedComparisons ?? 0,
      total: stats?.comparisons ?? 0,
      icon: SplitSquareHorizontal,
    },
    {
      section: "banners" as AdminSection,
      label: "Active Banners",
      live: stats?.activeBanners ?? 0,
      total: stats?.banners ?? 0,
      icon: Megaphone,
    },
    {
      section: "faqs" as AdminSection,
      label: "Verified FAQs",
      live: stats?.publishedFaqs ?? 0,
      total: stats?.faqs ?? 0,
      icon: HelpCircle,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Editorial Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="relative overflow-hidden rounded-2xl bg-navy p-6 text-white shadow-[0_18px_40px_-20px_rgba(20,32,43,0.55)] md:p-7"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-accent/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-[#e8c6a2]/10 blur-3xl"
        />
        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#ffd4b3]">
              <span className="size-1.5 rounded-full bg-success" />
              Forma PVC Studio CMS
            </span>
            <h2 className="mt-3 font-display text-2xl font-normal tracking-tight text-white sm:text-3xl">
              {greeting},{" "}
              <span className="italic text-[#ffbe90]">
                {email.split("@")[0]}
              </span>
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-white/75">
              Manage your PVC wall panels, modular kitchens, walkthrough videos,
              gallery photos, and incoming customer quote enquiries in one place.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <AdminButton
              variant="primary"
              size="lg"
              onClick={onCreateDesign}
              className="!bg-accent hover:!bg-[#d15c15]"
            >
              <Plus size={16} /> Add New Design
            </AdminButton>
            <AdminButton
              variant="outline"
              size="lg"
              onClick={() => onNavigate("enquiries")}
              className="!border-white/20 !bg-white/10 !text-white hover:!bg-white/20"
            >
              <MessageSquareText size={16} /> View Enquiries
            </AdminButton>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/15 px-4 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            >
              Live Site <ExternalLink size={14} />
            </Link>
          </div>
        </div>
      </motion.section>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.key}
              type="button"
              onClick={item.action}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: idx * 0.05 }}
              className={`group relative overflow-hidden rounded-2xl border p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(20,32,43,0.16)] ${
                item.highlight
                  ? "border-[#f3c6a5] bg-gradient-to-br from-[#fffaf5] to-white"
                  : "border-[#e8dfd3] bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`grid size-11 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${item.iconBg}`}
                >
                  <Icon size={20} />
                </div>
                <ArrowUpRight
                  size={17}
                  className="text-[#b5aa9c] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-action"
                />
              </div>
              <div className="mt-4 text-xs font-bold uppercase tracking-[0.08em] text-muted">
                {item.label}
              </div>
              <div className="mt-1 font-heading text-3xl font-extrabold tracking-tight text-foreground">
                {loading && item.value == null ? (
                  <span className="inline-block h-8 w-12 animate-pulse rounded-lg bg-[#efe8dd]" />
                ) : (
                  (item.value ?? "—")
                )}
              </div>
              <div className="mt-1.5 text-xs font-medium text-muted">
                {item.sub}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Pipeline Bar */}
      {(stats?.enquiries ?? 0) > 0 && (
        <div className="rounded-2xl border border-[#e8dfd3] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-sm font-bold text-foreground">
                Enquiry Pipeline Breakdown
              </h3>
              <p className="text-xs text-muted">
                Click any stage to filter leads immediately
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {STATUS_OPTIONS.map((status) => {
                const meta = ENQUIRY_STATUS_META[status];
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => onNavigate("enquiries", status)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-[#f6efe5]"
                  >
                    <span className={`size-2 rounded-full ${meta.dot}`} />
                    <span>{meta.label}</span>
                    <span className="font-bold text-muted">
                      ({byStatus[status] ?? 0})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-3.5 flex h-2.5 w-full overflow-hidden rounded-full bg-[#f1eae0]">
            {STATUS_OPTIONS.map((status) => {
              const count = byStatus[status] ?? 0;
              if (!count) return null;
              const pct = (count / totalEnq) * 100;
              return (
                <div
                  key={status}
                  style={{ width: `${pct}%` }}
                  title={`${ENQUIRY_STATUS_META[status].label}: ${count}`}
                  className={`h-full transition-all duration-500 ${ENQUIRY_STATUS_META[status].bar}`}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Two-column Workspace */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Recent Enquiries */}
        <section className="rounded-2xl border border-[#e8dfd3] bg-white p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-base font-bold text-foreground">
                Recent Customer Enquiries
              </h3>
              <p className="text-xs text-muted">
                Latest quote requests and site visit leads
              </p>
            </div>
            <AdminButton
              variant="ghost"
              size="sm"
              onClick={() => onNavigate("enquiries")}
            >
              View all <ArrowUpRight size={14} />
            </AdminButton>
          </div>

          {stats?.recentEnquiries && stats.recentEnquiries.length > 0 ? (
            <div className="divide-y divide-[#f1eae0]">
              {stats.recentEnquiries.map((enquiry) => {
                const meta = ENQUIRY_STATUS_META[enquiry.status];
                return (
                  <button
                    key={enquiry.id}
                    type="button"
                    onClick={() => onNavigate("enquiries")}
                    className="group flex w-full items-center gap-3.5 py-3.5 text-left transition-colors first:pt-1 last:pb-1 hover:bg-[#fcfaf6] rounded-xl px-2 -mx-2"
                  >
                    <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#fbf4ec] to-[#f0e3d3] font-heading text-xs font-extrabold text-action ring-1 ring-[#e8d6c2]">
                      {getInitials(enquiry.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-bold text-foreground group-hover:text-action">
                          {enquiry.name}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-muted">
                          <MapPin size={11} /> {enquiry.city}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                        <span className="font-medium text-foreground/80">
                          {enquiry.workType}
                        </span>
                        {enquiry.area && <span>· {enquiry.area}</span>}
                        {Array.isArray(enquiry.photos) &&
                          enquiry.photos.length > 0 && (
                            <span className="inline-flex items-center gap-1 text-action">
                              · <ImageIcon size={11} /> {enquiry.photos.length}{" "}
                              photo{enquiry.photos.length > 1 ? "s" : ""}
                            </span>
                          )}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.bg} ${meta.text} ${meta.border}`}
                      >
                        <span className={`size-1.5 rounded-full ${meta.dot}`} />
                        {meta.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                        <Clock size={10} />
                        {formatRelativeTime(enquiry.createdAt)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Inbox}
              title="No enquiries yet"
              description="Customer quote requests submitted through the website will appear here in real time."
            />
          )}
        </section>

        {/* Right Column: Latest Designs + Storefront Readiness */}
        <div className="space-y-6 xl:col-span-5">
          <section className="rounded-2xl border border-[#e8dfd3] bg-white p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  Recent Designs
                </h3>
                <p className="text-xs text-muted">
                  Latest additions in your catalog
                </p>
              </div>
              <AdminButton
                variant="ghost"
                size="sm"
                onClick={() => onNavigate("projects")}
              >
                Manage <ArrowUpRight size={14} />
              </AdminButton>
            </div>

            {stats?.recentDesigns && stats.recentDesigns.length > 0 ? (
              <div className="space-y-2.5">
                {stats.recentDesigns.slice(0, 4).map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onNavigate("projects")}
                    className="group flex w-full items-center gap-3 rounded-xl border border-[#efe7dc] p-2 text-left transition-all duration-150 hover:border-[#dcc8b2] hover:bg-[#fcfaf6]"
                  >
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#f2ebe0]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveAdminMedia(project.coverUrl)}
                        alt={project.coverAlt}
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold text-foreground group-hover:text-action">
                        {project.name}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                        <span>{project.category?.name ?? "Catalog"}</span>
                        <span>·</span>
                        <span className="font-semibold text-foreground/80">
                          {formatINR(project.startingPrice)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <StatusBadge
                          tone={project.published ? "success" : "neutral"}
                          dot
                        >
                          {project.published ? "Live" : "Draft"}
                        </StatusBadge>
                        {project.videoUrl && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-action">
                            <Film size={11} /> Video
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">No designs added yet.</p>
            )}
          </section>

          <section className="rounded-2xl border border-[#e8dfd3] bg-white p-5">
            <h3 className="font-heading text-base font-bold text-foreground">
              Storefront Readiness
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              Verified & published sections visible on the homepage
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {readiness.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.section}
                    type="button"
                    onClick={() => onNavigate(item.section)}
                    className="group rounded-xl border border-[#ece3d6] bg-[#fcfaf7] p-3 text-left transition-all duration-150 hover:border-[#d9c4ad] hover:bg-white hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <Icon
                        size={16}
                        className="text-action transition-transform group-hover:scale-110"
                      />
                      {item.live > 0 && (
                        <CheckCircle2 size={14} className="text-success" />
                      )}
                    </div>
                    <div className="mt-2.5 font-heading text-lg font-extrabold text-foreground">
                      {item.live}
                      <span className="text-xs font-medium text-muted">
                        {" "}
                        / {item.total}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-muted group-hover:text-foreground">
                      {item.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
