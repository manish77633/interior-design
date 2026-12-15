"use client";

import {
  ArrowRight,
  ChevronDown,
  CircleHelp,
  Film,
  Mail,
  Menu,
  MessageCircle,
  Search as SearchIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { content } from "@/lib/content";
import { homeContent, photos } from "@/lib/home-content";

const { brand, navigation } = content;
type Service = { id: string; name: string; description: string };

const featuredServices = [
  "wall-panels",
  "modular-kitchens",
  "ceilings",
  "beds",
  "wardrobes",
  "dining-tables",
];

function Search({
  services,
  onSelect,
  onClose,
}: {
  services: Service[];
  onSelect: () => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const fieldId = useId();
  useEffect(() => {
    field.current?.focus({ preventScroll: true });
  }, []);
  const words = query.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const results = words.length
    ? services.filter(({ name, description }) =>
        words.every((word) =>
          `${name} ${description}`.toLowerCase().includes(word),
        ),
      )
    : [];

  return (
    <form
      role="search"
      className="forma-inline-search"
      onSubmit={(event: FormEvent) => event.preventDefault()}
    >
      <div className="forma-search-field">
        <SearchIcon size={20} aria-hidden />
        <label htmlFor={fieldId} className="sr-only">
          Search services
        </label>
        <input
          ref={field}
          id={fieldId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search interiors…"
          autoComplete="off"
        />
        <button type="button" onClick={onClose} aria-label="Close search">
          <X size={19} aria-hidden />
        </button>
      </div>
      {words.length > 0 && (
        <div className="forma-search-results" aria-label="Search results">
          {results.length ? (
            results.map(({ id, name }) => (
              <Link
                key={id}
                href={`/services#${id}`}
                onClick={onSelect}
                className="forma-resource"
              >
                <span>{name}</span>
                <ArrowRight size={17} aria-hidden />
              </Link>
            ))
          ) : (
            <p role="status" className="p-3 text-sm text-muted">
              No matching services.
            </p>
          )}
        </div>
      )}
    </form>
  );
}

export function WhatsAppLink({
  href,
  floating = false,
  compact = false,
}: {
  href: string | null;
  floating?: boolean;
  compact?: boolean;
}) {
  const className = floating
    ? "fixed bottom-4 right-3 z-30 grid size-12 place-items-center rounded-full bg-[#25d366] shadow-lg hover:bg-[#20bf5c] md:bottom-6 md:right-6 md:size-14"
    : compact
      ? "forma-nav-icon"
      : "inline-flex min-h-11 items-center text-sm font-bold text-[#165c40]";
  const icon = floating ? (
    <Image src="/whatsapp.svg" alt="" width={27} height={27} unoptimized />
  ) : (
    <MessageCircle
      size={compact ? 23 : 17}
      className={compact ? "" : "mr-1.5 shrink-0"}
      aria-hidden
    />
  );
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {icon}
        <span className={floating || compact ? "sr-only" : undefined}>
          {navigation.whatsapp}
        </span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link
      href="/contact"
      className={className}
      aria-label="WhatsApp number pending. View contact options."
      title="WhatsApp number pending"
    >
      {icon}
      <span className={floating || compact ? "sr-only" : undefined}>
        {navigation.whatsapp}
      </span>
    </Link>
  );
}

export function SiteHeader({
  services = navigation.services,
}: {
  services?: Service[];
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerId = useId();
  const pathname = usePathname();
  const panelId = useId();
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const [panel, setPanel] = useState<
    "services" | "resources" | "search" | null
  >(null);
  const [pastHero, setPastHero] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const previewService = services.find((service) => service.id === previewId);
  const previewPhoto =
    homeContent.categories.find((category) => category.id === previewId)
      ?.image ?? photos.wall;

  function toggle(next: NonNullable<typeof panel>, button: HTMLButtonElement) {
    trigger.current = button;
    setPreviewId(null);
    setPanel(panel === next ? null : next);
  }

  function openHover(
    next: "services" | "resources",
    button: HTMLButtonElement,
  ) {
    clearTimeout(hoverTimer.current);
    if (panel === "search") return;
    trigger.current = button;
    if (panel !== next) setPreviewId(null);
    setPanel(next);
  }

  function queueHoverClose() {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      setPanel((current) => (current === "search" ? current : null));
    }, 150);
  }

  function closeWithFocus() {
    setPanel(null);
    requestAnimationFrame(() =>
      trigger.current?.focus({ preventScroll: true }),
    );
  }

  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  useEffect(() => {
    const hero =
      pathname === "/" ? document.querySelector(".video-hero") : null;
    const element = header.current;
    if (!element) return;
    let lastY = Math.max(0, window.scrollY);
    delete element.dataset.scrollHidden;
    const update = () => {
      const y = Math.max(0, window.scrollY);
      setPastHero(!!hero && hero.getBoundingClientRect().bottom < 96);
      if (y < 96) {
        delete element.dataset.scrollHidden;
        lastY = y;
      } else if (Math.abs(y - lastY) >= 12) {
        if (
          y > lastY &&
          !element.matches(":focus-within") &&
          !element.querySelector("dialog[open]")
        ) {
          element.dataset.scrollHidden = "true";
          setPanel(null);
        } else {
          delete element.dataset.scrollHidden;
        }
        lastY = y;
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  useEffect(() => {
    if (!panel) return;
    const outside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        setPanel(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setPanel(null);
      requestAnimationFrame(() =>
        trigger.current?.focus({ preventScroll: true }),
      );
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [panel]);

  function closeDrawer() {
    drawer.current?.close();
  }

  function openDrawer() {
    setPanel(null);
    drawer.current?.showModal();
    setDrawerOpen(true);
  }

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) drawer.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <header
      ref={header}
      className="site-header"
      onPointerLeave={(event) => {
        if (
          event.pointerType === "mouse" &&
          (panel === "services" || panel === "resources")
        ) {
          clearTimeout(hoverTimer.current);
          setPanel(null);
        }
      }}
      data-search-open={panel === "search"}
      data-theme={pathname === "/" && !pastHero ? "glass" : "light"}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3"
      >
        Skip to content
      </a>
      <div className="forma-nav-row">
        <div className="flex min-w-0 items-center gap-1 sm:gap-2">
          <Link href="/" className="forma-brand" onClick={() => setPanel(null)}>
            <span className="block whitespace-nowrap text-lg font-extrabold leading-none tracking-tight sm:text-2xl xl:text-[30px]">
              Forma <span className="forma-nav-accent">PVC</span>
            </span>
            <span className="mt-1 block text-[8px] font-bold uppercase tracking-[.2em] sm:text-[9px]">
              Interior Systems
            </span>
            <span className="sr-only"> Home</span>
          </Link>
        </div>
        <nav aria-label="Main navigation" className="forma-nav-viewport">
          <div className="forma-nav-links">
            <Link
              href="/"
              inert={panel === "search"}
              className="forma-nav-link forma-home-link"
              onClick={() => setPanel(null)}
              aria-current={pathname === "/" ? "page" : undefined}
            >
              Home
            </Link>
            <Link
              href="/work"
              onClick={() => setPanel(null)}
              aria-current={pathname === "/work" ? "page" : undefined}
              className="forma-nav-link"
            >
              Our Work
            </Link>
            <button
              type="button"
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse")
                  openHover("services", event.currentTarget);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse" && panel === "services")
                  queueHoverClose();
              }}
              onClick={(event) => {
                if (
                  event.detail > 0 &&
                  matchMedia("(hover: hover) and (pointer: fine)").matches
                ) {
                  openHover("services", event.currentTarget);
                } else {
                  toggle("services", event.currentTarget);
                }
              }}
              aria-expanded={panel === "services"}
              aria-controls={panel === "services" ? panelId : undefined}
              className="forma-nav-link"
            >
              Services <ChevronDown size={15} aria-hidden />
            </button>
            <Link
              href="/designs"
              onClick={() => setPanel(null)}
              aria-current={pathname === "/designs" ? "page" : undefined}
              className="forma-nav-link"
            >
              Design Ideas
            </Link>
            <button
              type="button"
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse")
                  openHover("resources", event.currentTarget);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse" && panel === "resources")
                  queueHoverClose();
              }}
              onClick={(event) => {
                if (
                  event.detail > 0 &&
                  matchMedia("(hover: hover) and (pointer: fine)").matches
                ) {
                  openHover("resources", event.currentTarget);
                } else {
                  toggle("resources", event.currentTarget);
                }
              }}
              aria-expanded={panel === "resources"}
              aria-controls={panel === "resources" ? panelId : undefined}
              className="forma-nav-link"
            >
              Resources <ChevronDown size={15} aria-hidden />
            </button>
            <Link
              href="/about"
              onClick={() => setPanel(null)}
              aria-current={pathname === "/about" ? "page" : undefined}
              className="forma-nav-link"
            >
              About
            </Link>
          </div>
        </nav>
        <div className="forma-search-slot">
          {panel === "search" && (
            <Search
              services={services}
              onSelect={() => setPanel(null)}
              onClose={closeWithFocus}
            />
          )}
        </div>
        <div className="forma-nav-actions flex shrink-0 items-center gap-1 sm:gap-3 xl:gap-4">
          <button
            type="button"
            ref={searchButton}
            aria-label="Open search"
            aria-expanded={panel === "search"}
            onClick={(event) => toggle("search", event.currentTarget)}
            className="forma-nav-icon"
          >
            <SearchIcon size={22} aria-hidden />
          </button>
          <button
            type="button"
            onClick={openDrawer}
            aria-controls={drawerId}
            aria-expanded={drawerOpen}
            aria-label="Open menu"
            className="forma-mobile-menu forma-nav-icon"
          >
            <Menu size={22} aria-hidden />
          </button>
          <Link
            href="/quote"
            onClick={() => setPanel(null)}
            className="forma-desktop-quote forma-primary-cta"
          >
            {navigation.quote} <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
      </div>
      {(panel === "services" || panel === "resources") && (
        <div
          id={panelId}
          className={`forma-nav-panel ${panel === "services" ? "forma-nav-mega" : "forma-nav-resources"}`}
          onPointerEnter={() => clearTimeout(hoverTimer.current)}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") queueHoverClose();
          }}
        >
          {panel === "resources" && (
            <nav aria-label="Resources" className="forma-resources-grid">
              {[
                {
                  href: "/#reels-heading",
                  title: "Project Walkthroughs",
                  detail: "See interiors in motion",
                  Icon: Film,
                },
                {
                  href: "/#faq",
                  title: "FAQs",
                  detail: "Materials, planning and installation",
                  Icon: CircleHelp,
                },
                {
                  href: "/contact",
                  title: "Contact",
                  detail: "Talk to Forma PVC Studio",
                  Icon: Mail,
                },
              ].map(({ href, title, detail, Icon }) => (
                <Link
                  href={href}
                  key={href}
                  onClick={() => setPanel(null)}
                  className="forma-resource"
                >
                  <span className="forma-resource-icon">
                    <Icon size={20} aria-hidden />
                  </span>
                  <span className="forma-resource-copy">
                    <strong>{title}</strong>
                    <small>{detail}</small>
                  </span>
                  <ArrowRight size={16} aria-hidden />
                </Link>
              ))}
            </nav>
          )}
          {panel === "services" && (
            <>
              <div className="forma-mega-intro">
                <p className="text-xs font-bold uppercase tracking-[.18em]">
                  Our Services
                </p>
                <h2 className="mt-4 font-display text-[clamp(1.65rem,2.7vw,2.6rem)] leading-tight">
                  Explore Our{" "}
                  <em className="block text-action">PVC Solutions</em>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#565247]">
                  Custom PVC interiors for every space.
                </p>
                <Link
                  href="/services"
                  onClick={() => setPanel(null)}
                  className="mt-4 inline-flex min-h-11 items-center gap-3 text-sm font-bold"
                >
                  <span className="grid size-9 place-items-center rounded-full border border-current">
                    <ArrowRight size={17} aria-hidden />
                  </span>
                  View All Services
                </Link>
              </div>
              <nav
                aria-label="Interior services"
                className="forma-mega-products"
              >
                {featuredServices
                  .flatMap((id) =>
                    services.filter((service) => service.id === id),
                  )
                  .map((service) => (
                    <Link
                      key={service.id}
                      href={`/services#${service.id}`}
                      onClick={() => setPanel(null)}
                      onPointerEnter={() => setPreviewId(service.id)}
                      onFocus={() => setPreviewId(service.id)}
                      data-preview={
                        previewId === service.id ? "true" : undefined
                      }
                      className="forma-mega-product"
                    >
                      <Image
                        src={
                          homeContent.categories.find(
                            (category) => category.id === service.id,
                          )?.image.src ?? photos.living.src
                        }
                        width={68}
                        height={60}
                        alt=""
                        className="size-[52px] shrink-0 rounded-xl object-cover xl:h-[60px] xl:w-[68px]"
                      />
                      <span>{service.name}</span>
                      <ArrowRight
                        size={17}
                        className="ml-auto shrink-0"
                        aria-hidden
                      />
                    </Link>
                  ))}
              </nav>
              <Link
                href={
                  previewService
                    ? `/services#${previewService.id}`
                    : "/services"
                }
                onClick={() => setPanel(null)}
                className="forma-mega-preview relative isolate flex min-h-56 items-end overflow-hidden rounded-2xl text-white"
              >
                <Image
                  key={previewPhoto.src}
                  src={previewPhoto.src}
                  alt=""
                  fill
                  sizes="360px"
                  className="forma-mega-preview-photo -z-20 object-cover"
                />
                <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 to-transparent" />
                <span className="flex w-full items-end justify-between gap-3 p-5 text-lg leading-tight">
                  {previewService?.name ??
                    "Custom PVC Interiors for Modern Homes"}
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-current">
                    <ArrowRight size={17} aria-hidden />
                  </span>
                </span>
              </Link>
            </>
          )}
        </div>
      )}
      <dialog
        id={drawerId}
        ref={drawer}
        onClose={() => setDrawerOpen(false)}
        onClick={(event) => {
          if (event.currentTarget === event.target) closeDrawer();
        }}
        aria-label="Mobile menu"
        className="site-drawer forma-mobile-dialog"
      >
        <div className="forma-mobile-shell">
          <div className="forma-mobile-top">
            <Link
              href="/"
              onClick={closeDrawer}
              aria-label={`${brand} home`}
              className="forma-mobile-brand"
            >
              Forma <span>PVC</span>
              <small>Interior Systems</small>
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Search interiors"
                className="forma-nav-icon"
                onClick={() => {
                  closeDrawer();
                  searchButton.current?.click();
                }}
              >
                <SearchIcon size={21} aria-hidden />
              </button>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close menu"
                className="forma-nav-icon"
              >
                <X size={22} aria-hidden />
              </button>
            </div>
          </div>
          <nav aria-label="Mobile navigation" className="forma-mobile-links">
            <Link
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              onClick={closeDrawer}
            >
              Home
            </Link>
            <Link
              href="/work"
              aria-current={pathname === "/work" ? "page" : undefined}
              onClick={closeDrawer}
            >
              {navigation.work}
            </Link>
            <details name="mobile-navigation">
              <summary>
                Services <ChevronDown size={17} aria-hidden />
              </summary>
              <ul>
                <li><Link href="/services" onClick={closeDrawer}>View All Services</Link></li>
                {services.map(({ id, name }) => (
                  <li key={id}>
                    <Link
                      href={`/services#${id}`}
                      onClick={closeDrawer}
                    >
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
            <Link
              href="/designs"
              aria-current={pathname === "/designs" ? "page" : undefined}
              onClick={closeDrawer}
            >
              Design Ideas
            </Link>
            <details name="mobile-navigation">
              <summary>
                Resources <ChevronDown size={17} aria-hidden />
              </summary>
              <ul>
                <li>
                  <Link href="/#reels-heading" onClick={closeDrawer}>
                    Project Walkthroughs
                  </Link>
                </li>
                <li>
                  <Link href="/#faq" onClick={closeDrawer}>
                    FAQs
                  </Link>
                </li>
              </ul>
            </details>
            <Link
              href="/about"
              aria-current={pathname === "/about" ? "page" : undefined}
              onClick={closeDrawer}
            >
              About
            </Link>
          </nav>
          <div className="forma-mobile-contact">
            <Link href="/contact" onClick={closeDrawer}>
              <Mail size={19} aria-hidden /> Contact Us{" "}
              <ArrowRight size={17} aria-hidden />
            </Link>
          </div>
        </div>
      </dialog>
    </header>
  );
}
