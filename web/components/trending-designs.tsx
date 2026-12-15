"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import type { Project } from "@/lib/home-content";
import { DesignCard } from "./design-card";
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
