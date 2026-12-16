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
        <Image
          src={image.src}
          alt=""
          fill
          sizes={sizes}
          unoptimized={unoptimized}
        />
      </div>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        unoptimized={unoptimized}
      />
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
  const categoryName =
    category ??
    content.navigation.services.find(({ id }) => id === project.categorySlug)
      ?.name ??
    project.categorySlug;
  const finish = list && project.specifications?.["Shown finish"];

  return (
    <article
      className="portfolio-card"
      data-flip-id={project.slug}
      data-list={list}
    >
      <Link
        href={href}
        className="portfolio-card-surface"
        aria-label={project.name}
      >
        {media ?? (
          <div className="portfolio-card-media">
            <DesignCardImage image={project.image} />
          </div>
        )}
        <div className="portfolio-card-copy">
          <p className="portfolio-eyebrow">
            {categoryName}
            {project.sample && " · Concept"}
          </p>
          <h3 className="font-heading font-semibold">
            <span className="block truncate" title={project.name}>
              {project.name}
            </span>
          </h3>
          <p className="portfolio-card-description">{project.description}</p>
          {finish && <p>Finish shown: {finish}</p>}
          {!media && project.startingPrice != null && (
            <p className="font-bold">
              Starting ₹
              {new Intl.NumberFormat("en-IN").format(project.startingPrice)} /
              sq ft
            </p>
          )}
          <span className="portfolio-detail-link" aria-hidden="true">
            <ArrowRight size={19} />
          </span>
        </div>
      </Link>
    </article>
  );
}
