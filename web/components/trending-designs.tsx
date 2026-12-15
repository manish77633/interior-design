"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { content } from "@/lib/content";
import type { Project } from "@/lib/home-content";
import { HorizontalGallery } from "./horizontal-gallery";

const filters = [
  ["All", ""],
  ["Wall", "wall-panels"],
  ["Ceiling", "ceilings"],
  ["Wardrobe", "wardrobes"],
  ["Kitchen", "modular-kitchens"],
  ["Bed", "beds"],
  ["Table", "tables"],
];

export function DesignCard({
  project,
  compact = false,
  portrait = false,
}: {
  project: Project;
  compact?: boolean;
  portrait?: boolean;
}) {
  const category = content.navigation.services.find(
    ({ id }) => id === project.categorySlug,
  )?.name;
  return (
    <article className="group flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-card border border-line bg-white shadow-[0_3px_10px_rgba(47,32,23,0.10)] transition-[border-color,box-shadow] hover:border-foreground/25 hover:shadow-[0_5px_14px_rgba(47,32,23,0.15)]">
      <Link href={`/design/${project.slug}`} className="block flex-1">
        <div className={`relative overflow-hidden bg-panel ${compact ? "aspect-[3/2]" : portrait ? "aspect-[2/3]" : "aspect-[4/3] md:aspect-[1.16]"}`}>
          <Image
            src={project.image.src}
            alt={project.image.alt}
            unoptimized={!project.image.src.startsWith("/designs/")}
            fill
            sizes="(max-width: 767px) 48vw, 380px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </div>
        <div className="px-2.5 pt-2.5 md:px-3.5 md:pt-3">
          <p className="text-[11px] font-medium tracking-wide text-muted">
            {category ?? project.categorySlug}
            {project.sample && " · Concept"}
          </p>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug md:text-base">
            {project.name}
          </h3>
          <p className="mt-1 hidden min-h-9 text-xs leading-[18px] text-muted md:line-clamp-2">
            {project.description}
          </p>
          {project.startingPrice != null && (
            <p className="mt-1 text-xs font-bold">
              Starting ₹
              {new Intl.NumberFormat("en-IN").format(project.startingPrice)} /
              sq ft
            </p>
          )}
        </div>
      </Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-line px-2.5 py-2.5 md:px-3.5">
        <Link
          href={`/design/${project.slug}`}
          className="hidden min-h-10 items-center text-xs font-medium underline-offset-4 hover:underline sm:inline-flex"
        >
          View details
        </Link>
        <Link
          href={`/quote?project=${project.slug}&category=${project.categorySlug}`}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-action px-3 text-xs font-medium text-action transition-colors hover:bg-action hover:text-white"
        >
          Get Quote <ArrowRight size={13} aria-hidden />
        </Link>
      </div>
    </article>
  );
}

export function TrendingDesigns({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState("");
  const reduce = useReducedMotion();
  const matches = !filter
    ? projects
    : projects.filter((project) =>
        filter === "tables"
          ? ["dining-tables", "coffee-tables", "study-tables"].includes(
              project.categorySlug,
            )
          : project.categorySlug === filter,
      );
  return (
    <section
      id="our-work"
      className="site-container py-10 md:py-14"
      aria-labelledby="trending-title"
    >
      <h2
        id="trending-title"
        className="text-center text-xl font-medium leading-tight md:text-[26px]"
      >
        Top Trending Designs
      </h2>
      <div
        className="my-4 flex justify-start gap-4 overflow-x-auto whitespace-nowrap border-b border-line px-2 text-sm [scrollbar-width:none] sm:justify-center"
        aria-label="Filter trending designs"
      >
        {filters.map(([label, value]) => (
          <button
            key={label}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className="min-h-10 border-b-2 border-transparent px-1 text-muted aria-pressed:border-accent aria-pressed:font-bold aria-pressed:text-foreground"
          >
            {label}
          </button>
        ))}
      </div>
      <motion.div
        key={filter}
        initial={reduce ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.2 }}
      >
        {matches.length ? (
          <>
            <div className="grid grid-cols-2 gap-2 md:hidden">
              {matches.slice(0, 4).map((project) => (
                <DesignCard key={project.slug} project={project} />
              ))}
            </div>
            <div className="hidden md:block lg:px-4">
              <HorizontalGallery label="trending designs" compact>
                {matches.map((project) => (
                  <DesignCard key={project.slug} project={project} />
                ))}
              </HorizontalGallery>
            </div>
          </>
        ) : (
          <p className="py-7 text-center text-sm text-muted">
            No designs are available in this category yet.
          </p>
        )}
      </motion.div>
      <div className="mt-3 text-center">
        <Link
          href="/designs"
          className="inline-flex min-h-11 items-center text-sm font-bold text-action"
        >
          View all designs <ArrowRight size={15} className="ml-1" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
