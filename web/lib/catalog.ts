import { cabinetProjects } from "./cabinet-projects";
import { studyTableDesigns } from "./study-table-designs";
import { retiredTvUnitSlugs, tvUnitDesigns } from "./tv-unit-designs";
import { diningDesigns } from "./dining-designs";
import { bedDesigns } from "./bed-designs";
import { ceilingDesigns } from "./ceiling-designs";
import { kitchenDesigns } from "./kitchen-designs";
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
  additionalWallPanelDesigns,
  initialProjects,
  homeContent,
} from "./home-content";

const additionalDesigns = [
  ...tvUnitDesigns,
  ...additionalWallPanelDesigns,
  ...ceilingDesigns,
  ...wardrobeDesigns,
  ...kitchenDesigns,
  ...bedDesigns,
  ...diningDesigns,
  ...studyTableDesigns,
  ...cabinetProjects,
];

const cabinetCollection = [
  ...cabinetProjects,
  ...kitchenDesigns.filter(
    ({ slug }) => slug === "taupe-kitchen-with-glass-display",
  ),
  ...wardrobeDesigns.filter(
    ({ slug }) => slug === "two-tone-sliding-wardrobe-with-loft",
  ),
];

function isVisibleProject(project: CatalogProject) {
  return (
    project.categorySlug !== "coffee-tables" &&
    !retiredTvUnitSlugs.has(project.slug) &&
    project.slug !== "matte-kitchen-storage" &&
    (project.categorySlug !== "cabinets" ||
      Boolean(project.image.src && project.video))
  );
}

function getPublishedCategories() {
  return getApi<CatalogCategory[]>("/categories").then((categories) =>
    categories?.filter(({ slug }) => slug !== "coffee-tables"),
  );
}

export async function getCatalog(
  category = "",
  q = "",
  page = 1,
): Promise<CatalogResponse> {
  if (category === "tv-units" || category === "cabinets") {
    const search = q.toLowerCase();
    const projects = (await getPortfolioProjects(category)).filter((project) =>
      `${project.name} ${project.description}`.toLowerCase().includes(search),
    );
    const limit = 12;
    return {
      items: projects.slice((page - 1) * limit, page * limit),
      total: projects.length,
      page,
      limit,
    };
  }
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
  if (
    result &&
    (result.total > 0 || (await getPublishedCategories())?.length)
  ) {
    const items = result.items.filter(isVisibleProject).map(normalizeProject);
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
        isVisibleProject(project) &&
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
  if (retiredTvUnitSlugs.has(slug) || slug === "matte-kitchen-storage")
    return undefined;
  const response = await apiResponse(`/projects/${encodeURIComponent(slug)}`);
  const extraDesign = additionalDesigns.find(
    (project) => project.slug === slug,
  );
  if (response?.status === 404) {
    if (extraDesign || (await getPublishedCategories())?.length)
      return extraDesign;
    return initialProjects.find((project) => project.slug === slug);
  }
  if (response?.ok) {
    const project = (await response.json()) as CatalogProject;
    return project.categorySlug === "coffee-tables" ? undefined : normalizeProject(project);
  }
  return (
    extraDesign ?? initialProjects.find((project) => project.slug === slug)
  );
}

export async function getPortfolioProjects(category: string) {
  if (category === "cabinets") return cabinetCollection;
  const params = new URLSearchParams({
    limit: "60",
    ...(category ? { category } : {}),
  });
  const first = await getApi<CatalogResponse>(`/projects?${params}`);
  const projects =
    first && (first.total > 0 || (await getPublishedCategories())?.length)
      ? [
          ...first.items,
          ...(
            await Promise.all(
              Array.from(
                {
                  length: Math.max(0, Math.ceil(first.total / first.limit) - 1),
                },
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
  const visibleProjects = projects.filter(
    ({ slug }) => !retiredTvUnitSlugs.has(slug),
  );
  const known = new Set(visibleProjects.map(({ slug }) => slug));
  return [
    ...visibleProjects,
    ...additionalDesigns.filter(
      (project) =>
        (!category || project.categorySlug === category) &&
        !known.has(project.slug),
    ),
  ];
}
