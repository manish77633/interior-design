import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { content } from "@/lib/content";
import type { CatalogProject } from "@/lib/api";

export function DesignCardImage({
  image,
  sizes = "(max-width: 639px) 48vw, (max-width: 1199px) 42vw, 335px",
}: {
  image: CatalogProject["image"];
  sizes?: string;
}) {
  const unoptimized = !image.src.startsWith("/designs/");
  return (
    <>
      <div className="portfolio-card-backdrop" aria-hidden>
        <Image src={image.src} alt="" fill sizes={sizes} unoptimized={unoptimized} />
      </div>
      <Image src={image.src} alt={image.alt} fill sizes={sizes} unoptimized={unoptimized} />
    </>
  );
}

export function DesignCard({
  project,
  category,
  media,
  list = false,
}: {
  project: CatalogProject;
  category?: string;
  media?: ReactNode;
  list?: boolean;
}) {
  const href = `/design/${project.slug}`;
  const categoryName = category ?? content.navigation.services.find(
    ({ id }) => id === project.categorySlug,
  )?.name ?? project.categorySlug;
  const finish = list && project.specifications?.["Shown finish"];

  return (
    <article className="portfolio-card" data-flip-id={project.slug} data-list={list}>
      <div className="portfolio-card-surface">
        {media ?? (
          <Link href={href} className="portfolio-card-media" tabIndex={-1}>
            <DesignCardImage image={project.image} />
          </Link>
        )}
        <div className="portfolio-card-copy">
          <p className="portfolio-eyebrow">
            {categoryName}
            {project.sample && " · Concept"}
          </p>
          <h3 className="font-heading font-semibold">
            <Link href={href} className="block truncate" title={project.name}>
              {project.name}
            </Link>
          </h3>
          <p className="portfolio-card-description">{project.description}</p>
          {finish && <p>Finish shown: {finish}</p>}
          {!media && project.startingPrice != null && (
            <p className="font-bold">
              Starting ₹{new Intl.NumberFormat("en-IN").format(project.startingPrice)} / sq ft
            </p>
          )}
          <Link
            className="portfolio-detail-link"
            href={href}
            aria-label={`View design: ${project.name}`}
          >
            <ArrowRight size={19} aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
