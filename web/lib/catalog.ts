import {
  apiResponse,
  getApi,
  normalizeProject,
  type CatalogCategory,
  type CatalogProject,
  type CatalogResponse,
} from "./api";
import {
  additionalTvUnitDesigns,
  additionalWallPanelDesigns,
  initialProjects,
  homeContent,
} from "./home-content";

const additionalDesigns = [...additionalTvUnitDesigns, ...additionalWallPanelDesigns];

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
  const search = q.toLowerCase();
  const matchesSearch = (project: CatalogProject) =>
    `${project.name} ${project.description}`.toLowerCase().includes(search);
  const extraDesigns = additionalDesigns.filter(
    (project) => project.categorySlug === category && matchesSearch(project),
  );
  if (result) {
    const items = result.items.map(normalizeProject);
    if (page === 1) {
      items.unshift(
        ...extraDesigns.filter(
          (design) => !items.some(({ slug }) => slug === design.slug),
        ),
      );
    }
    return { ...result, items };
  }
  const items = [
    ...initialProjects.filter(
      (project) =>
        (!category || project.categorySlug === category) &&
        matchesSearch(project),
    ),
    ...extraDesigns,
  ];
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
  const extraDesign = additionalDesigns.find(
    (project) => project.slug === slug,
  );
  if (response?.status === 404) return extraDesign;
  if (response?.ok)
    return normalizeProject((await response.json()) as CatalogProject);
  return (
    extraDesign ?? initialProjects.find((project) => project.slug === slug)
  );
}
