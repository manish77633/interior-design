import {
  apiResponse,
  getApi,
  normalizeProject,
  type CatalogCategory,
  type CatalogProject,
  type CatalogResponse,
} from "./api";
import { initialProjects, homeContent } from "./home-content";

export async function getCatalog(
  category = "",
  q = "",
  page = 1,
): Promise<CatalogResponse> {
  const params = new URLSearchParams({
    page: String(page),
    ...(category ? { category } : {}),
    ...(q ? { q } : {}),
  });
  const result = await getApi<CatalogResponse>(`/projects?${params}`);
  if (result) return { ...result, items: result.items.map(normalizeProject) };
  const items = initialProjects.filter(
    (project) =>
      (!category || project.categorySlug === category) &&
      `${project.name} ${project.description}`
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return {
    items: items.slice((page - 1) * 12, page * 12),
    total: items.length,
    page,
    limit: 12,
  };
}

export async function getCategories(): Promise<CatalogCategory[]> {
  return (
    (await getApi<CatalogCategory[]>("/categories")) ??
    homeContent.categories.map((category) => ({
      id: category.id,
      slug: category.id,
      name: category.name,
      description: category.description,
      imageUrl: category.image.src,
    }))
  );
}

export async function findProject(
  slug: string,
): Promise<CatalogProject | undefined> {
  const response = await apiResponse(`/projects/${encodeURIComponent(slug)}`);
  if (response?.status === 404) return undefined;
  if (response?.ok)
    return normalizeProject((await response.json()) as CatalogProject);
  return initialProjects.find((project) => project.slug === slug);
}
