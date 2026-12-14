import type { MetadataRoute } from "next";
import { getApi, type CatalogResponse } from "@/lib/api";
import { siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = siteUrl();
  if (!url) return [];
  const list = [
    "/",
    "/designs",
    "/work",
    "/about",
    "/contact",
    "/quote",
    "/privacy",
  ];
  const first = await getApi<CatalogResponse>("/projects?limit=60");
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
        list.push(`/design/${project.slug}`);
  }
  return list.map((path) => ({ url: new URL(path, url).href }));
}
