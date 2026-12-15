import type { MetadataRoute } from "next";
import { siteIndexable, siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const url = siteUrl();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/styleguide"] },
    sitemap: url && siteIndexable() ? new URL("/sitemap.xml", url).href : undefined,
  };
}
