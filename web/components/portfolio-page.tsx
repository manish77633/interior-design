import { redirect } from "next/navigation";
import { mediaUrl } from "@/lib/api";
import Image from "next/image";
import { getCategories, getPortfolioProjects } from "@/lib/catalog";
import { homeContent, photos, homepageWallPanel } from "@/lib/home-content";
import { PortfolioBrowser } from "./portfolio-browser";

export async function PortfolioPage({
  route,
  params,
}: {
  route: "/work" | "/designs";
  params: { category?: string | string[]; q?: string | string[] };
}) {
  if (params.category === "coffee-tables") redirect(route);

  const [categories, allProjects] = await Promise.all([
    getCategories(),
    getPortfolioProjects(
      typeof params.category === "string" &&
        /^[a-z0-9-]{1,100}$/.test(params.category)
        ? params.category
        : "",
    ),
  ]);
  const selected = categories.find(({ slug }) => slug === params.category);
  const categoryPhoto = (slug: string, src: string | null) =>
    slug === "wall-panels"
      ? homepageWallPanel.src
      : ((src ? mediaUrl(src) : null) ??
        homeContent.categories.find(({ id }) => id === slug)?.image.src ??
        photos.living.src);
  const hero = selected
    ? categoryPhoto(selected.slug, selected.imageUrl)
    : photos.wardrobe.src;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";

  return (
    <div className="portfolio-page">
      <section className="portfolio-hero" aria-labelledby="portfolio-title">
        <div className="portfolio-hero-photo" key={hero}>
          <Image
            src={hero}
            alt=""
            fill
            preload
            sizes="(max-width: 639px) 100vw, 65vw"
            unoptimized={!hero.startsWith("/designs/")}
          />
        </div>
        <div className="portfolio-shell portfolio-hero-copy">
          <p className="portfolio-eyebrow">Design Ideas</p>
          <h1 id="portfolio-title" className="font-display">
            PVC Interior
            <br />
            <em>Inspiration</em>
          </h1>
          <p>
            Explore PVC interiors, from fitted wardrobes and modular kitchens to
            ceilings and wall panels.
          </p>
        </div>
      </section>
      <PortfolioBrowser
        key={`${selected?.slug ?? ""}:${q}`}
        route={route}
        category={selected?.slug ?? ""}
        title={selected?.name ?? "All Interior Designs"}
        description={
          selected?.description ??
          "Browse PVC interior designs by room, finish, and configuration."
        }
        projects={allProjects}
        initialQuery={q}
        categories={categories.map(({ slug, name, imageUrl }) => ({
          slug,
          name,
          photo: categoryPhoto(slug, imageUrl),
        }))}
      />
    </div>
  );
}
