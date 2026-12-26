"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Megaphone,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  SplitSquareHorizontal,
  Star,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { browserApi } from "@/lib/api";
import { DashboardView } from "./admin/dashboard-view";
import { DesignsView } from "./admin/designs-view";
import { EnquiriesView } from "./admin/enquiries-view";
import {
  BannersView,
  CategoriesView,
  ComparisonsView,
  FaqsView,
  MediaGalleryView,
  ReviewsView,
  SettingsView,
} from "./admin/sections-views";
import {
  RequestError,
  adminRequest,
  errorMessage,
  getInitials,
  jsonBody,
  type AdminBanner,
  type AdminCategory,
  type AdminComparison,
  type AdminEnquiry,
  type AdminFaq,
  type AdminProject,
  type AdminProjectImage,
  type AdminReview,
  type AdminSection,
  type AdminSetting,
  type DashboardData,
  type EnquiryStatus,
  type ToastItem,
} from "./admin/types";
import {
  AdminButton,
  ConfirmDialog,
  ToastStack,
  adminInputClass,
  adminLabelClass,
} from "./admin/ui-primitives";

type NavItem = {
  id: AdminSection;
  label: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  canCreate?: boolean;
  createLabel?: string;
};

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Overview",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        description: "Storefront overview, enquiry pipeline & catalog health",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "Leads & CRM",
    items: [
      {
        id: "enquiries",
        label: "Enquiries",
        description: "Manage customer quote requests, WhatsApp leads & site photos",
        icon: Inbox,
      },
    ],
  },
  {
    title: "Catalog",
    items: [
      {
        id: "projects",
        label: "Designs",
        description: "Products, walkthrough videos, angle galleries & specs",
        icon: Layers,
        canCreate: true,
        createLabel: "Add Design",
      },
      {
        id: "categories",
        label: "Categories",
        description: "Organize wall panels, ceilings, wardrobes & kitchens",
        icon: FolderKanban,
        canCreate: true,
        createLabel: "Add Category",
      },
      {
        id: "project-images",
        label: "Media Gallery",
        description: "Manage multi-angle design gallery photos",
        icon: ImageIcon,
        canCreate: true,
        createLabel: "Upload Photo",
      },
    ],
  },
  {
    title: "Showcase & Trust",
    items: [
      {
        id: "comparisons",
        label: "Before & After",
        description: "Interactive site transformation comparison sliders",
        icon: SplitSquareHorizontal,
        canCreate: true,
        createLabel: "Add Pair",
      },
      {
        id: "banners",
        label: "Banners & Offers",
        description: "Hero banner headlines & countdown promotional strips",
        icon: Megaphone,
        canCreate: true,
        createLabel: "Add Banner",
      },
      {
        id: "reviews",
        label: "Reviews",
        description: "Verified real customer testimonials & ratings",
        icon: Star,
        canCreate: true,
        createLabel: "Add Review",
      },
      {
        id: "faqs",
        label: "FAQs",
        description: "Verified answers about PVC quality, cost & warranty",
        icon: HelpCircle,
        canCreate: true,
        createLabel: "Add FAQ",
      },
    ],
  },
  {
    title: "System",
    items: [
      {
        id: "settings",
        label: "Site Settings",
        description: "Homepage brand video & trusted material supplier logos",
        icon: Settings,
      },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function AdminPanel() {
  const [session, setSession] = useState<string | null | undefined>(undefined);
  const [section, setSection] = useState<AdminSection>("dashboard");
  const [enquiryFilter, setEnquiryFilter] = useState<EnquiryStatus | "ALL">("ALL");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Data caches
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [projectImages, setProjectImages] = useState<AdminProjectImage[]>([]);
  const [comparisons, setComparisons] = useState<AdminComparison[]>([]);
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [faqs, setFaqs] = useState<AdminFaq[]>([]);
  const [settings, setSettings] = useState<AdminSetting[]>([]);

  const [loading, setLoading] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [revision, setRevision] = useState(0);
  const [openNewSignal, setOpenNewSignal] = useState(0);
  const [designEditorActive, setDesignEditorActive] = useState(false);

  // Toasts & Confirm Delete Modal
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const notify = useCallback(
    (type: ToastItem["type"], message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Check active session on mount
  useEffect(() => {
    if (!browserApi) return;
    let active = true;
    adminRequest<{ email: string }>("me")
      .then((user) => {
        if (active) setSession(user.email);
      })
      .catch((err) => {
        if (!active) return;
        setSession(null);
        if (!(err instanceof RequestError && err.status === 401)) {
          setLoginError(errorMessage(err));
        }
      });
    return () => {
      active = false;
    };
  }, []);

  // Fetch data for active section (+ always keep sidebar badge stats fresh)
  useEffect(() => {
    if (!session) return;
    let active = true;
    const startTimer = setTimeout(() => {
      if (active) setLoading(true);
    }, 0);

    async function load() {
      try {
        const dashPromise = adminRequest<DashboardData>("dashboard");
        if (section === "dashboard") {
          const data = await dashPromise;
          if (active) setDashboard(data);
        } else if (section === "enquiries") {
          const [dash, data] = await Promise.all([
            dashPromise,
            adminRequest<AdminEnquiry[]>("enquiries"),
          ]);
          if (active) {
            setDashboard(dash);
            setEnquiries(data);
          }
        } else if (section === "projects") {
          const [dash, proj, cats] = await Promise.all([
            dashPromise,
            adminRequest<AdminProject[]>("projects"),
            adminRequest<AdminCategory[]>("categories"),
          ]);
          if (active) {
            setDashboard(dash);
            setProjects(proj);
            setCategories(cats);
          }
        } else if (section === "categories") {
          const [dash, cats] = await Promise.all([
            dashPromise,
            adminRequest<AdminCategory[]>("categories"),
          ]);
          if (active) {
            setDashboard(dash);
            setCategories(cats);
          }
        } else if (section === "project-images") {
          const [dash, imgs, proj] = await Promise.all([
            dashPromise,
            adminRequest<AdminProjectImage[]>("project-images"),
            adminRequest<AdminProject[]>("projects"),
          ]);
          if (active) {
            setDashboard(dash);
            setProjectImages(imgs);
            setProjects(proj);
          }
        } else if (section === "comparisons") {
          const [dash, list] = await Promise.all([
            dashPromise,
            adminRequest<AdminComparison[]>("comparisons"),
          ]);
          if (active) {
            setDashboard(dash);
            setComparisons(list);
          }
        } else if (section === "banners") {
          const [dash, list] = await Promise.all([
            dashPromise,
            adminRequest<AdminBanner[]>("banners"),
          ]);
          if (active) {
            setDashboard(dash);
            setBanners(list);
          }
        } else if (section === "reviews") {
          const [dash, list] = await Promise.all([
            dashPromise,
            adminRequest<AdminReview[]>("reviews"),
          ]);
          if (active) {
            setDashboard(dash);
            setReviews(list);
          }
        } else if (section === "faqs") {
          const [dash, list] = await Promise.all([
            dashPromise,
            adminRequest<AdminFaq[]>("faqs"),
          ]);
          if (active) {
            setDashboard(dash);
            setFaqs(list);
          }
        } else if (section === "settings") {
          const [dash, list] = await Promise.all([
            dashPromise,
            adminRequest<AdminSetting[]>("settings"),
          ]);
          if (active) {
            setDashboard(dash);
            setSettings(list);
          }
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof RequestError && err.status === 401) {
          setSession(null);
        }
        notify("error", errorMessage(err));
      } finally {
        clearTimeout(startTimer);
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
      clearTimeout(startTimer);
    };
  }, [session, section, revision, notify]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoginBusy(true);
    setLoginError("");
    try {
      const account = await adminRequest<{ email: string }>(
        "login",
        jsonBody("POST", {
          email: form.get("email"),
          password: form.get("password"),
        }),
      );
      setSession(account.email);
      notify("success", `Signed in as ${account.email}`);
    } catch (err) {
      setLoginError(errorMessage(err));
    } finally {
      setLoginBusy(false);
    }
  }

  async function signOut() {
    try {
      await adminRequest("logout", { method: "POST" });
      setSession(null);
      setSection("dashboard");
      setMobileNavOpen(false);
      setDashboard(null);
      setEnquiries([]);
      setProjects([]);
    } catch (err) {
      notify("error", errorMessage(err));
    }
  }

  function navigate(next: AdminSection, statusFilter?: EnquiryStatus) {
    setSection(next);
    if (next === "enquiries") {
      setEnquiryFilter(statusFilter ?? "ALL");
    }
    setOpenNewSignal(0);
    setDesignEditorActive(false);
    setMobileNavOpen(false);
  }

  function askDelete(path: string, title: string, description: string) {
    setConfirmState({
      title,
      description,
      onConfirm: async () => {
        await adminRequest(path, { method: "DELETE" });
        setRevision((v) => v + 1);
        notify("success", "Record deleted.");
      },
    });
  }

  async function executeConfirm() {
    if (!confirmState) return;
    setConfirmBusy(true);
    try {
      await confirmState.onConfirm();
      setConfirmState(null);
    } catch (err) {
      if (err instanceof RequestError && err.status === 401) setSession(null);
      notify("error", errorMessage(err));
    } finally {
      setConfirmBusy(false);
    }
  }

  const activeNav = ALL_NAV_ITEMS.find((i) => i.id === section) ?? ALL_NAV_ITEMS[0];

  /* ------------------------------------------------------------------------
     API NOT CONNECTED / CHECKING SESSION / SIGN-IN SCREEN
  ------------------------------------------------------------------------ */
  if (!browserApi) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f4ef] p-6">
        <div className="max-w-md rounded-2xl border border-[#e8dfd3] bg-white p-8 text-center shadow-sm">
          <h1 className="font-heading text-xl font-extrabold text-foreground">
            API Connection Needed
          </h1>
          <p className="mt-2 text-sm text-muted">
            Configure <code className="rounded bg-[#f4eee5] px-1.5 py-0.5">NEXT_PUBLIC_API_BASE_URL</code> in{" "}
            <code className="rounded bg-[#f4eee5] px-1.5 py-0.5">web/.env.local</code> to connect the Forma Admin Panel.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-action hover:underline"
          >
            <ArrowLeft size={15} /> Return to website
          </Link>
        </div>
      </div>
    );
  }

  if (session === undefined) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f4ef] p-6">
        <div
          role="status"
          className="flex flex-col items-center gap-3 text-center"
        >
          <div className="grid size-12 place-items-center rounded-2xl bg-navy text-white shadow-md">
            <Loader2 size={22} className="animate-spin text-accent" />
          </div>
          <p className="text-sm font-semibold text-muted">
            Checking your session…
          </p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="forma-admin relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f5f0e8] p-4 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-accent/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -right-24 size-96 rounded-full bg-navy/10 blur-3xl"
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl border border-[#e4dacb] bg-white shadow-[0_28px_70px_-28px_rgba(20,32,43,0.28)] md:grid-cols-12"
        >
          {/* Left Editorial Showcase Panel */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-navy p-9 text-white md:col-span-5 md:flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/designs/living-room.webp"
              alt=""
              className="absolute inset-0 size-full object-cover opacity-25 mix-blend-luminosity"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-navy/85 via-navy/75 to-navy/95" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#ffd4b3]">
                <Sparkles size={11} /> Admin Studio
              </div>
              <div className="mt-5 font-heading text-2xl font-extrabold tracking-tight">
                Forma <span className="text-accent">PVC</span>
              </div>
              <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/60">
                Interior Systems
              </div>
            </div>

            <div className="relative z-10 my-8">
              <h2 className="font-display text-3xl leading-tight text-white">
                Crafted spaces,{" "}
                <em className="text-[#ffbe90]">effortlessly managed.</em>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Upload PVC interior designs, walkthrough videos, angle galleries,
                and track customer quote leads from one workspace.
              </p>
            </div>

            <div className="relative z-10 flex items-center gap-2 text-xs text-white/65">
              <ShieldCheck size={15} className="text-success" />
              Protected session · HttpOnly JWT authentication
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="p-7 sm:p-10 md:col-span-7">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-action transition-colors hover:underline"
            >
              <ArrowLeft size={14} aria-hidden /> Back to website
            </Link>

            <div className="mt-6">
              <h1 className="font-heading text-2xl font-extrabold text-foreground">
                Sign in to Forma Admin
              </h1>
              <p className="mt-1 text-sm text-muted">
                Enter your administrator credentials to open the CMS dashboard.
              </p>
            </div>

            <form onSubmit={signIn} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-email" className={adminLabelClass}>
                  Email
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  placeholder="admin@formapvc.com"
                  className={adminInputClass}
                />
              </div>

              <div>
                <label htmlFor="admin-password" className={adminLabelClass}>
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="Enter your password"
                    className={`${adminInputClass} pr-10`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide characters" : "Reveal characters"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-[#f4eee5] hover:text-foreground"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-xs font-semibold text-[#b91c1c]"
                >
                  {loginError}
                </div>
              )}

              <AdminButton
                type="submit"
                size="lg"
                disabled={loginBusy}
                className="w-full"
              >
                {loginBusy && <Loader2 size={16} className="animate-spin" />}
                {loginBusy ? "Signing in…" : "Sign in"}
              </AdminButton>
            </form>
          </div>
        </motion.div>
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </div>
    );
  }

  const userEmail = session;

  /* ------------------------------------------------------------------------
     SIDEBAR CONTENT (Shared between Desktop Rail & Mobile Drawer)
  ------------------------------------------------------------------------ */
  function renderSidebarContent(isMobile: boolean) {
    const compact = !isMobile && sidebarCollapsed;
    return (
      <div className="flex h-full flex-col bg-navy text-white">
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5"
            title="Forma PVC Studio"
          >
            <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent to-action font-heading text-sm font-black text-white shadow-md">
              FP
            </div>
            {!compact && (
              <div className="min-w-0 leading-tight">
                <div className="truncate font-heading text-base font-extrabold tracking-tight text-white">
                  Forma <span className="text-accent">PVC</span>
                </div>
                <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/55">
                  Admin Studio
                </div>
              </div>
            )}
          </Link>
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
              className="grid size-9 place-items-center rounded-xl text-white/75 hover:bg-white/10 hover:text-white"
            >
              <X size={19} />
            </button>
          )}
        </div>

        {/* Grouped Navigation */}
        <nav
          aria-label="Admin sections"
          className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              {!compact && (
                <div className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">
                  {group.title}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = section === item.id;
                  const badgeCount =
                    item.id === "enquiries"
                      ? dashboard?.newEnquiries
                      : item.id === "projects"
                        ? dashboard?.designs
                        : undefined;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={compact ? item.label : undefined}
                      onClick={() => navigate(item.id)}
                      className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-150 ${
                        active
                          ? "bg-white/12 text-white shadow-xs"
                          : "text-white/70 hover:bg-white/6 hover:text-white"
                      } ${compact ? "justify-center px-0" : ""}`}
                    >
                      {active && (
                        <motion.span
                          layoutId={isMobile ? "mobile-nav-pill" : "desktop-nav-pill"}
                          transition={{ type: "spring", stiffness: 450, damping: 35 }}
                          className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-accent"
                        />
                      )}
                      <Icon
                        size={18}
                        className={`shrink-0 transition-colors ${
                          active
                            ? "text-accent"
                            : "text-white/60 group-hover:text-white"
                        }`}
                      />
                      {!compact && (
                        <>
                          <span className="truncate">{item.label}</span>
                          {badgeCount != null && badgeCount > 0 && (
                            <span
                              className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                item.id === "enquiries"
                                  ? "bg-accent text-white"
                                  : "bg-white/12 text-white/85"
                              }`}
                            >
                              {badgeCount}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom User & Site Links */}
        <div className="shrink-0 space-y-2 border-t border-white/10 p-3">
          {!compact && (
            <div className="flex items-center gap-2.5 rounded-xl bg-white/6 px-3 py-2">
              <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent/25 font-heading text-xs font-extrabold text-[#ffbe90]">
                {getInitials(userEmail.split("@")[0])}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-white">
                  Administrator
                </div>
                <div className="truncate text-[11px] text-white/55">
                  {userEmail}
                </div>
              </div>
            </div>
          )}
          <div className={`flex gap-1.5 ${compact ? "flex-col" : ""}`}>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title="View live website"
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-xs font-semibold text-white/80 transition-colors hover:bg-white/12 hover:text-white ${
                compact ? "w-full px-0" : "flex-1"
              }`}
            >
              <ExternalLink size={14} />
              {!compact && <span>Live Site</span>}
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              title="Sign out"
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-xs font-semibold text-white/80 transition-colors hover:bg-[#dc2626]/25 hover:text-[#fca5a5] ${
                compact ? "w-full px-0" : "flex-1"
              }`}
            >
              <LogOut size={14} />
              {!compact && <span>Sign out</span>}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------
     AUTHENTICATED WORDPRESS-STYLE STUDIO SHELL
  ------------------------------------------------------------------------ */
  return (
    <div className="forma-admin flex min-h-screen bg-[#f7f4ef] text-foreground">
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 transition-[width] duration-200 lg:block ${
          sidebarCollapsed ? "w-[78px]" : "w-[264px]"
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 bg-navy/55 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 36 }}
              className="relative z-10 h-full w-[272px] max-w-[85vw] shadow-2xl"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Admin Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#e8dfd3] bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="grid size-9 shrink-0 place-items-center rounded-xl border border-[#e4dacb] text-foreground hover:bg-[#f6efe5] lg:hidden"
            >
              <Menu size={18} />
            </button>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden size-9 shrink-0 place-items-center rounded-xl border border-[#e4dacb] text-muted transition-colors hover:bg-[#f6efe5] hover:text-foreground lg:grid"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen size={17} />
              ) : (
                <PanelLeftClose size={17} />
              )}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                <span>Forma Admin</span>
                <ChevronRight size={12} />
                <span className="text-action">{activeNav.label}</span>
              </div>
              <h1 className="truncate font-heading text-base font-extrabold text-foreground sm:text-lg">
                {activeNav.label}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setRevision((v) => v + 1)}
              title="Refresh data"
              aria-label="Refresh data"
              className="grid size-9 place-items-center rounded-xl border border-[#e4dacb] bg-white text-muted transition-colors hover:bg-[#f6efe5] hover:text-foreground"
            >
              <RefreshCw size={15} className={loading ? "animate-spin text-action" : ""} />
            </button>

            {activeNav.canCreate && !(section === "projects" && designEditorActive) && (
              <AdminButton
                size="sm"
                onClick={() => setOpenNewSignal((v) => v + 1)}
                className="hidden sm:inline-flex"
              >
                <Plus size={15} /> {activeNav.createLabel ?? "Add New"}
              </AdminButton>
            )}

            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#e4dacb] bg-white px-3 text-xs font-bold text-foreground transition-colors hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#b91c1c] lg:hidden"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </header>

        {/* Workspace Canvas */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mb-5 hidden items-center justify-between gap-4 sm:flex">
            <p className="text-sm text-muted">{activeNav.description}</p>
            {loading && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-muted ring-1 ring-[#e8dfd3]"
              >
                <Loader2 size={12} className="animate-spin text-action" />
                Syncing…
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {section === "dashboard" && (
                <DashboardView
                  stats={dashboard}
                  email={session}
                  loading={loading}
                  onNavigate={navigate}
                  onCreateDesign={() => {
                    setSection("projects");
                    setOpenNewSignal((v) => v + 1);
                  }}
                />
              )}

              {section === "enquiries" && (
                <EnquiriesView
                  key={enquiryFilter}
                  enquiries={enquiries}
                  loading={loading}
                  initialFilter={enquiryFilter}
                  onUpdateStatus={async (id, status) => {
                    try {
                      await adminRequest(
                        `enquiries/${id}`,
                        jsonBody("PATCH", { status }),
                      );
                      setEnquiries((prev) =>
                        prev.map((row) =>
                          row.id === id ? { ...row, status } : row,
                        ),
                      );
                      setRevision((v) => v + 1);
                      notify("success", "Enquiry updated.");
                    } catch (err) {
                      if (err instanceof RequestError && err.status === 401)
                        setSession(null);
                      notify("error", errorMessage(err));
                    }
                  }}
                  onDelete={(enquiry) =>
                    askDelete(
                      `enquiries/${enquiry.id}`,
                      `Delete enquiry from “${enquiry.name}”?`,
                      "This permanently removes the lead record and any attached customer site photos.",
                    )
                  }
                />
              )}

              {section === "projects" && (
                <DesignsView
                  key={`projects-${openNewSignal}`}
                  projects={projects}
                  categories={categories}
                  loading={loading}
                  autoOpenNew={openNewSignal > 0}
                  onEditorChange={setDesignEditorActive}
                  onRefresh={() => setRevision((v) => v + 1)}
                  onNotify={notify}
                  onDelete={(project) =>
                    askDelete(
                      `projects/${project.id}`,
                      `Delete design “${project.name}”?`,
                      "This removes the design and its linked gallery photos from the catalog.",
                    )
                  }
                />
              )}

              {section === "categories" && (
                <CategoriesView
                  key={`categories-${openNewSignal}`}
                  categories={categories}
                  loading={loading}
                  autoOpenNew={openNewSignal > 0}
                  onRefresh={() => setRevision((v) => v + 1)}
                  onNotify={notify}
                  onDelete={(cat) =>
                    askDelete(
                      `categories/${cat.id}`,
                      `Delete category “${cat.name}”?`,
                      "Categories that still contain designs cannot be deleted until their designs are moved or removed.",
                    )
                  }
                />
              )}

              {section === "project-images" && (
                <MediaGalleryView
                  key={`gallery-${openNewSignal}`}
                  images={projectImages}
                  projects={projects}
                  loading={loading}
                  autoOpenNew={openNewSignal > 0}
                  onRefresh={() => setRevision((v) => v + 1)}
                  onNotify={notify}
                  onDelete={(img) =>
                    askDelete(
                      `project-images/${img.id}`,
                      "Delete gallery photo?",
                      `Remove “${img.alt}” from its design gallery.`,
                    )
                  }
                />
              )}

              {section === "comparisons" && (
                <ComparisonsView
                  key={`comparisons-${openNewSignal}`}
                  items={comparisons}
                  loading={loading}
                  autoOpenNew={openNewSignal > 0}
                  onRefresh={() => setRevision((v) => v + 1)}
                  onNotify={notify}
                  onDelete={(item) =>
                    askDelete(
                      `comparisons/${item.id}`,
                      `Delete “${item.title}”?`,
                      "This removes the before & after comparison pair from the database.",
                    )
                  }
                />
              )}

              {section === "banners" && (
                <BannersView
                  key={`banners-${openNewSignal}`}
                  banners={banners}
                  loading={loading}
                  autoOpenNew={openNewSignal > 0}
                  onRefresh={() => setRevision((v) => v + 1)}
                  onNotify={notify}
                  onDelete={(banner) =>
                    askDelete(
                      `banners/${banner.id}`,
                      `Delete banner “${banner.title}”?`,
                      "This removes the banner or offer strip permanently.",
                    )
                  }
                />
              )}

              {section === "reviews" && (
                <ReviewsView
                  key={`reviews-${openNewSignal}`}
                  reviews={reviews}
                  loading={loading}
                  autoOpenNew={openNewSignal > 0}
                  onRefresh={() => setRevision((v) => v + 1)}
                  onNotify={notify}
                  onDelete={(rev) =>
                    askDelete(
                      `reviews/${rev.id}`,
                      `Delete review by ${rev.name}?`,
                      "This removes the customer testimonial permanently.",
                    )
                  }
                />
              )}

              {section === "faqs" && (
                <FaqsView
                  key={`faqs-${openNewSignal}`}
                  faqs={faqs}
                  loading={loading}
                  autoOpenNew={openNewSignal > 0}
                  onRefresh={() => setRevision((v) => v + 1)}
                  onNotify={notify}
                  onDelete={(faq) =>
                    askDelete(
                      `faqs/${faq.id}`,
                      "Delete FAQ?",
                      `Remove “${faq.question}” from the FAQ list.`,
                    )
                  }
                />
              )}

              {section === "settings" && (
                <SettingsView
                  settings={settings}
                  loading={loading}
                  onRefresh={() => setRevision((v) => v + 1)}
                  onNotify={notify}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Global Overlays */}
      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ""}
        description={confirmState?.description ?? ""}
        busy={confirmBusy}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => void executeConfirm()}
      />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
