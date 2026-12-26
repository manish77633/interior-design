import type { MetadataRoute } from "next";
import { getApi, type CatalogResponse } from "@/lib/api";
import { retiredTvUnitSlugs, tvUnitDesigns } from "@/lib/tv-unit-designs";
import { getCategories } from "@/lib/catalog";
import { siteIndexable, siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = siteUrl();
  if (!url || !siteIndexable()) return [];
  const list = [
    "/",
    "/designs",
    "/work",
    "/services",
    "/about",
    "/contact",
    "/quote",
    "/privacy",
  ];
  const [categories, first] = await Promise.all([
    getCategories(),
    getApi<CatalogResponse>("/projects?limit=60"),
  ]);
  for (const { slug } of categories)
    list.push(`/designs?category=${encodeURIComponent(slug)}`);
  if (first) {
    const rest = await Promise.all(
      Array.from(
        { length: Math.min(99, Math.ceil(first.total / 60) - 1) },
        (_, index) =>
          getApi<CatalogResponse>(`/projects?limit=60&page=${index + 2}`),
      ),
    );
    for (const source of [first, ...rest])
      for (const project of source?.items ?? [])
        if (project.categorySlug !== "coffee-tables" && !retiredTvUnitSlugs.has(project.slug))
          list.push(`/design/${project.slug}`);
  }
  for (const { slug } of tvUnitDesigns) list.push(`/design/${slug}`);
  return [...new Set(list)].map((path) => ({ url: new URL(path, url).href }));
}
