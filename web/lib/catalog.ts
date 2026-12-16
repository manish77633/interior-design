import { ceilingDesigns } from "./ceiling-designs";
import { wardrobeDesigns } from "./wardrobe-designs";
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

const additionalDesigns = [
  ...additionalTvUnitDesigns,
  ...additionalWallPanelDesigns,
  ...ceilingDesigns,
  ...wardrobeDesigns,
];

function getPublishedCategories() {
  return getApi<CatalogCategory[]>("/categories");
}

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
  if (result && (result.total > 0 || (await getPublishedCategories())?.length)) {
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
  const published = await getPublishedCategories();
  return published?.length
    ? published
    : homeContent.categories.map((category) => ({
      id: category.id,
      slug: category.id,
      name: category.name,
      description: category.description,
      imageUrl: category.image.src,
    }));
}

export async function findProject(
  slug: string,
): Promise<CatalogProject | undefined> {
  const response = await apiResponse(`/projects/${encodeURIComponent(slug)}`);
  const extraDesign = additionalDesigns.find(
    (project) => project.slug === slug,
  );
  if (response?.status === 404) {
    if (extraDesign || (await getPublishedCategories())?.length) return extraDesign;
    return initialProjects.find((project) => project.slug === slug);
  }
  if (response?.ok)
    return normalizeProject((await response.json()) as CatalogProject);
  return (
    extraDesign ?? initialProjects.find((project) => project.slug === slug)
  );
}

export async function getPortfolioProjects(category: string) {
  const params = new URLSearchParams({
    limit: "60",
    ...(category ? { category } : {}),
  });
  const first = await getApi<CatalogResponse>(`/projects?${params}`);
  const projects = first && (first.total > 0 || (await getPublishedCategories())?.length)
    ? [
        ...first.items,
        ...(
          await Promise.all(
            Array.from(
              { length: Math.max(0, Math.ceil(first.total / first.limit) - 1) },
              (_, index) =>
                getApi<CatalogResponse>(
                  `/projects?${params}&page=${index + 2}`,
                ),
            ),
          )
        ).flatMap((result) => result?.items ?? []),
      ].map(normalizeProject)
    : initialProjects.filter(
        (project) => !category || project.categorySlug === category,
      );
  const known = new Set(projects.map(({ slug }) => slug));
  return [
    ...projects,
    ...additionalDesigns.filter(
      (project) =>
        (!category || project.categorySlug === category) &&
        !known.has(project.slug),
    ),
  ];
}
