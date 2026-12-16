"use client";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Grid2X2,
  House,
  Layers3,
  List,
  Pause,
  Play,
  Ruler,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { CatalogProject } from "@/lib/api";
import { DesignCard, DesignCardImage } from "./design-card";

const facets = [
  { name: "Style", all: "All styles", match: /style|design type|ceiling layout/i },
  { name: "Finish", all: "All finishes", match: /finish|colour|texture/i },
  { name: "Configuration", all: "All configurations", match: /storage|configuration|door type|layout/i },
];

function ProjectPreview({
  project,
  playing,
  activate,
  stop,
}: {
  project: CatalogProject;
  playing: boolean;
  activate: (slug: string) => void;
  stop: (slug: string) => void;
}) {
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const node = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = node.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop(project.slug);
    });
    observer.observe(video);
    const hide = () => {
      if (document.hidden) stop(project.slug);
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      video.pause();
      observer.disconnect();
      document.removeEventListener("visibilitychange", hide);
    };
  }, [playing, project.slug, stop]);

  return (
    <div
      className="portfolio-card-media"
      onPointerEnter={(event) => {
        if (
          event.pointerType !== "mouse" ||
          !project.video ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        timer.current = window.setTimeout(() => activate(project.slug), 500);
      }}
      onPointerLeave={() => {
        window.clearTimeout(timer.current);
        stop(project.slug);
      }}
    >
      <DesignCardImage
        image={project.image}
        sizes="(max-width: 639px) 95vw, (max-width: 1199px) 42vw, 335px"
      />
      {playing && (
        <video
          ref={node}
          src={project.video}
          poster={project.image.src}
          playsInline
          muted
          loop
          autoPlay
          preload="metadata"
          aria-label={`${project.name} preview`}
          onError={() => stop(project.slug)}
        />
      )}
      {project.video && (
        <button
          type="button"
          className="portfolio-preview"
          aria-label={`${playing ? "Stop" : "Play"} ${project.name} preview`}
          onClick={() => {
            window.clearTimeout(timer.current);
            if (playing) stop(project.slug);
            else activate(project.slug);
          }}
        >
          {playing ? (
            <Pause size={19} aria-hidden />
          ) : (
            <Play size={19} aria-hidden />
          )}
        </button>
      )}
    </div>
  );
}

export function PortfolioBrowser({
  route,
  category,
  title,
  description,
  projects,
  initialQuery,
  categories,
}: {
  route: "/work" | "/designs";
  category: string;
  title: string;
  description: string;
  projects: CatalogProject[];
  initialQuery: string;
  categories: { slug: string; name: string; photo: string }[];
}) {
  const rail = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [selection, setSelection] = useState<Record<string, string>>({});
  const [view, setView] = useState<"grid" | "list">("grid");
  const [limit, setLimit] = useState(12);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openFacet, setOpenFacet] = useState<string | null>(null);
  const filterPanelId = useId();
  const [preview, setPreview] = useState<string | null>(null);
  const stopPreview = useCallback((slug: string) => {
    setPreview((current) => (current === slug ? null : current));
  }, []);
  const term = useDeferredValue(query.trim().toLowerCase());
  const flipState = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const filtered = projects.filter((project) => {
    const specs = Object.entries(project.specifications ?? {});
    return (
      `${project.name} ${project.description} ${specs.map(([, value]) => value).join(" ")}`
        .toLowerCase()
        .includes(term) &&
      facets.every(
        ({ name, match }) =>
          !selection[name] ||
          specs.some(
            ([key, value]) => match.test(key) && value === selection[name],
          ),
      )
    );
  });

  useEffect(() => {
    gsap.registerPlugin(Flip, ScrollTrigger);
    const active = rail.current?.querySelector<HTMLElement>(
      '[aria-current="page"]',
    );
    if (active && rail.current)
      rail.current.scrollLeft = Math.max(
        0,
        active.offsetLeft - rail.current.clientWidth / 3,
      );
    return () => {
      animation.current?.kill();
    };
  }, []);

  useLayoutEffect(() => {
    if (!flipState.current) return;
    animation.current = Flip.from(flipState.current, {
      duration: 0.45,
      ease: "power2.inOut",
      scale: true,
    });
    flipState.current = null;
  }, [view, selection]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !grid.current)
      return;
    const context = gsap.context(() => {
      gsap.from(".portfolio-card-surface", {
        opacity: 0,
        y: 16,
        stagger: 0.035,
        duration: 0.48,
        ease: "power2.out",
        clearProps: "opacity,transform",
        scrollTrigger: { trigger: grid.current, start: "top 92%", once: true },
      });
    }, grid);
    return () => context.revert();
  }, []);

  function capture() {
    if (!grid.current || matchMedia("(max-width: 639px), (prefers-reduced-motion: reduce)").matches)
      return;
    animation.current?.progress(1);
    flipState.current = Flip.getState(
      grid.current.querySelectorAll(".portfolio-card"),
    );
  }

  function filter(name: string, value: string) {
    capture();
    setSelection({ ...selection, [name]: value });
    setLimit(12);
  }

  const filterOptions = facets
    .map((facet) => ({
      ...facet,
      options: [
        ...new Set(
          projects.flatMap(({ specifications }) =>
            Object.entries(specifications ?? {})
              .filter(([key]) => facet.match.test(key))
              .map(([, value]) => value),
          ),
        ),
      ].sort(),
    }))
    .filter(({ options }) => options.length > 0);

  const categoryItems = [
    { slug: "", name: "All Services", photo: "/designs/living-room.webp" },
    ...categories,
  ];

  return (
    <div className="portfolio-shell">
      <nav
        className="portfolio-category-navigation"
        aria-label="Service categories"
      >
        <button
          type="button"
          aria-label="Previous categories"
          onClick={() =>
            rail.current?.scrollBy({ left: -320, behavior: "smooth" })
          }
        >
          <ArrowLeft size={18} aria-hidden />
        </button>
        <div ref={rail} className="portfolio-category-rail" data-lenis-prevent-horizontal>
          {categoryItems.map(({ slug, name, photo }) => (
            <Link
              key={slug}
              href={
                slug ? `${route}?category=${encodeURIComponent(slug)}` : route
              }
              aria-current={slug === category ? "page" : undefined}
            >
              <span>
                <Image
                  src={photo}
                  alt=""
                  fill
                  sizes="150px"
                  unoptimized={!photo.startsWith("/designs/")}
                />
              </span>
              {name}
            </Link>
          ))}
        </div>
        <button
          type="button"
          aria-label="Next categories"
          onClick={() =>
            rail.current?.scrollBy({ left: 320, behavior: "smooth" })
          }
        >
          <ArrowRight size={18} aria-hidden />
        </button>
      </nav>

      <section
        className="portfolio-listing"
        aria-labelledby="portfolio-category"
      >
        <header className="portfolio-category-header">
          <h2 id="portfolio-category" className="font-display">
            {title}
          </h2>
          <p>{description}</p>
          <div className="portfolio-values">
            <span>
              <Layers3 aria-hidden /> {projects.length}{" "}
              {projects.length === 1 ? "design" : "designs"}
            </span>
            <span>
              <Ruler aria-hidden />
              Custom sizing
            </span>
            <span>
              <House aria-hidden />
              Made for your space
            </span>
          </div>
        </header>

        <div className="portfolio-toolbar">
          {!!filterOptions.length && (
            <button
              className="portfolio-filter-trigger"
              type="button"
              aria-label="Filters"
              aria-controls={filterPanelId}
              aria-expanded={filtersOpen}
              onClick={() => {
                setFiltersOpen(!filtersOpen);
                setOpenFacet(null);
              }}
            >
              <SlidersHorizontal size={19} aria-hidden />
            </button>
          )}
          {!!filterOptions.length && (
            <div id={filterPanelId} className="portfolio-filters" data-open={filtersOpen}>
              {filterOptions.map(({ name, all, options }) => {
                const selected = selection[name] ?? "";
                const expanded = openFacet === name;
                const optionsId = `${filterPanelId}-${name}`;
                return (
                  <div
                    key={name}
                    className="portfolio-facet"
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) {
                        setOpenFacet((current) => current === name ? null : current);
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Escape" && expanded) {
                        event.stopPropagation();
                        event.currentTarget.querySelector("button")?.focus();
                        setOpenFacet(null);
                      }
                    }}
                  >
                    <button
                      type="button"
                      className="portfolio-facet-trigger"
                      aria-label={`${name}: ${selected || all}`}
                      aria-expanded={expanded}
                      aria-controls={optionsId}
                      onClick={() => setOpenFacet(expanded ? null : name)}
                    >
                      <span>{selected || all}</span>
                      <ChevronDown size={16} aria-hidden />
                    </button>
                    <div id={optionsId} className="portfolio-facet-options" role="group" aria-label={`${name} options`} hidden={!expanded}>
                      {["", ...options].map((value) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={selected === value}
                          onClick={(event) => {
                            event.currentTarget.closest(".portfolio-facet")?.querySelector("button")?.focus();
                            setOpenFacet(null);
                            if (selected !== value) filter(name, value);
                          }}
                        >
                          <span>{value || all}</span>
                          {selected === value && <Check size={16} aria-hidden />}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <label className="portfolio-search">
            <Search size={18} aria-hidden />
            <span className="sr-only">Search designs</span>
            <input
              type="search"
              placeholder="Search designs…"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setLimit(12);
              }}
            />
          </label>
          <div
            className="portfolio-view"
            role="group"
            aria-label="Catalogue view"
          >
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              onClick={() => {
                if (view !== "grid") {
                  capture();
                  setView("grid");
                }
              }}
            >
              <Grid2X2 size={18} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="List view"
              aria-pressed={view === "list"}
              onClick={() => {
                if (view !== "list") {
                  capture();
                  setView("list");
                }
              }}
            >
              <List size={19} aria-hidden />
            </button>
          </div>
        </div>
        <div className="portfolio-results">
          <p role="status">
            {filtered.length} {filtered.length === 1 ? "design" : "designs"}{" "}
            found
          </p>
          {(query || Object.values(selection).some(Boolean)) && (
            <button
              type="button"
              onClick={() => {
                capture();
                setQuery("");
                setSelection({});
                setLimit(12);
              }}
            >
              Clear filters
            </button>
          )}
        </div>
        <div ref={grid} className="portfolio-grid" data-view={view}>
          {filtered.slice(0, limit).map((project) => (
            <DesignCard
              key={project.slug}
              project={project}
              category={categories.find(({ slug }) => slug === project.categorySlug)?.name}
              list={view === "list"}
              media={
                <ProjectPreview
                  project={project}
                  playing={preview === project.slug}
                  activate={setPreview}
                  stop={stopPreview}
                />
              }
            />
          ))}
        </div>
        {!filtered.length && (
          <p className="portfolio-empty">No designs match these filters.</p>
        )}
        {filtered.length > limit && (
          <button
            className="portfolio-load"
            type="button"
            onClick={() => setLimit(limit + 12)}
          >
            Show more designs <ArrowRight size={17} aria-hidden />
          </button>
        )}
      </section>

      <section className="portfolio-visit">
        <div className="portfolio-visit-image">
          <Image
            src="/designs/finishes.webp"
            fill
            sizes="240px"
            alt="Oak, walnut and neutral finish samples"
          />
        </div>
        <div>
          <h2 className="font-display">
            Want a custom{" "}
            {category
              ? `${title.toLowerCase().replace(/s$/, "")} design`
              : "interior design"}
            ?
          </h2>
          <p>Share your space details for a personalised design and quote.</p>
        </div>
        <Link
          href={
            category
              ? `/quote?intent=visit&category=${encodeURIComponent(category)}`
              : "/quote?intent=visit"
          }
        >
          <CalendarDays size={19} aria-hidden /> Request a Site Visit{" "}
          <ArrowRight size={17} aria-hidden />
        </Link>
      </section>
    </div>
  );
}
