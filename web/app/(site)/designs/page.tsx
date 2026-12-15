import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog, getCategories } from "@/lib/catalog";
import { DesignCard } from "@/components/trending-designs";
import { Button, Input, buttonClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "PVC Designs",
  description:
    "Browse wall panels, ceilings, wardrobes, modular kitchens and custom PVC furniture by category.",
};

export default async function Designs({ searchParams }: PageProps<"/designs">) {
  const params = await searchParams;
  const category =
    typeof params.category === "string" &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(params.category) &&
    params.category.length <= 100
      ? params.category
      : "";
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const page = Math.min(
    1000,
    Math.max(1, Math.floor(Number(params.page)) || 1),
  );
  const [result, categories] = await Promise.all([
    getCatalog(category, q, page),
    getCategories(),
  ]);
  const selected = categories.find((item) => item.slug === category);
  const link = (index: number) =>
    `/designs?${new URLSearchParams({ ...(category ? { category } : {}), ...(q ? { q } : {}), page: String(index) })}`;
  return (
    <section className="site-container py-8 md:py-12">
      <h1 className="text-2xl font-extrabold md:text-4xl">
        {selected?.name ?? "PVC Designs"}
      </h1>
      <p className="mt-2 text-sm text-muted">
        {selected?.description ??
          "Browse PVC concepts and request a quote for the designs you like."}
      </p>
      <form
        action="/designs"
        className="my-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <label className="grid gap-1.5 text-sm font-bold">
          Category
          <select
            name="category"
            defaultValue={category}
            className="min-h-11 rounded-card border border-foreground/25 bg-white px-3 font-medium"
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <Input
          id="filter-search"
          name="q"
          label="Search designs"
          defaultValue={q}
          maxLength={80}
        />
        <Button type="submit">Apply filters</Button>
      </form>
      {result.items.length ? (
        <div
          className={`grid grid-cols-2 gap-3 lg:gap-5 ${category === "tv-units" ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
        >
          {result.items.map((project) => (
            <DesignCard key={project.slug} project={project} portrait={project.categorySlug === "tv-units"} />
          ))}
        </div>
      ) : (
        <div className="rounded-card bg-panel p-6 text-sm">
          <p>No designs match these filters.</p>
          <Link
            href="/designs"
            className="mt-2 inline-flex min-h-11 items-center font-bold text-action"
          >
            Clear filters
          </Link>
        </div>
      )}
      {(page > 1 || page * result.limit < result.total) && (
        <nav
          aria-label="Design pages"
          className="mt-7 flex items-center justify-center gap-3"
        >
          {page > 1 && (
            <Link href={link(page - 1)} className={buttonClass("outline")}>
              Previous
            </Link>
          )}
          <span className="text-sm">Page {page}</span>
          {page * result.limit < result.total && (
            <Link href={link(page + 1)} className={buttonClass("outline")}>
              Next
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
