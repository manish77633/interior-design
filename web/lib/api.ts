import type { HomepageData } from "@/components/home-sections";
import type { Project } from "./home-content";
import { retiredTvUnitSlugs } from "./tv-unit-designs";

export type CatalogProject = Project & {
  specifications?: Record<string, string> | null;
};
export type CatalogResponse = {
  items: CatalogProject[];
  total: number;
  page: number;
  limit: number;
};
export type CatalogCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string | null;
};

export const browserApi =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "";

export function mediaUrl(value: string) {
  return value.startsWith("/uploads/") && browserApi
    ? `${browserApi}${value}`
    : value;
}

export async function getApi<T>(path: string): Promise<T | null> {
  const response = await apiResponse(path);
  if (!response?.ok) return null;
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function apiResponse(path: string) {
  const base = process.env.API_BASE_URL ?? browserApi;
  if (!base) return null;
  try {
    // In dev, handle an offline API in this request instead of a background revalidation.
    const cacheOptions: RequestInit =
      process.env.NODE_ENV === "development"
        ? { cache: "no-store" }
        : { next: { revalidate: 60 } };
    return await fetch(`${base.replace(/\/$/, "")}${path}`, {
      ...cacheOptions,
      signal: AbortSignal.timeout(3500),
    });
  } catch {
    return null;
  }
}

export function normalizeProject<T extends Project>(project: T): T {
  return {
    ...project,
    image: { ...project.image, src: mediaUrl(project.image.src) },
    gallery: project.gallery?.map((image) => ({
      ...image,
      src: mediaUrl(image.src),
    })),
    video: project.video ? mediaUrl(project.video) : undefined,
  };
}

export async function getHome() {
  const data = await getApi<HomepageData>("/home");
  if (!data) return undefined;
  const rawLogos = data.settings?.materialLogos;
  const materialLogos = Array.isArray(rawLogos)
    ? rawLogos.map((logo) => ({
        ...logo,
        url: typeof logo?.url === "string" ? mediaUrl(logo.url) : "",
      }))
    : undefined;
  return {
    ...data,
    categories: data.categories?.filter(({ slug }) => slug !== "coffee-tables").map((category) => ({
      ...category,
      imageUrl: category.imageUrl ? mediaUrl(category.imageUrl) : null,
    })),
    projects: data.projects
      ?.filter(
        ({ slug, categorySlug, video, image }) =>
          categorySlug !== "coffee-tables" &&
          !retiredTvUnitSlugs.has(slug) &&
          slug !== "matte-kitchen-storage" &&
          (categorySlug !== "cabinets" || Boolean(video && image.src)),
      )
      .map(normalizeProject),
    comparisons: data.comparisons?.map((pair) => ({
      ...pair,
      beforeUrl: mediaUrl(pair.beforeUrl),
      afterUrl: mediaUrl(pair.afterUrl),
    })),
    banners: data.banners?.map((banner) => ({
      ...banner,
      imageUrl: mediaUrl(banner.imageUrl),
    })),
    reviews: data.reviews?.map((review) => ({
      ...review,
      imageUrl: review.imageUrl ? mediaUrl(review.imageUrl) : null,
    })),
    settings: {
      ...data.settings,
      materialLogos,
      videoUrl:
        typeof data.settings?.videoUrl === "string"
          ? mediaUrl(data.settings.videoUrl)
          : undefined,
    },
  };
}
