import type { Metadata } from "next";
import Link from "next/link";
import { DesignCard } from "@/components/design-card";
import { getPortfolioProjects } from "@/lib/catalog";

export const metadata: Metadata = { title: "Our Work" };
export default async function WorkPage({ searchParams }: PageProps<"/work">) {
  const { category, q } = await searchParams;
  const categorySlug = typeof category === "string" ? category : "";
  const query = typeof q === "string" ? q.trim().toLowerCase() : "";
  const projects = (await getPortfolioProjects(categorySlug)).filter(
    (project) => project.sample === false &&
      `${project.name} ${project.description}`.toLowerCase().includes(query),
  );

  return (
    <section className="site-container py-10 md:py-16">
      <header className="mb-8">
        <h1 className="font-display text-4xl md:text-6xl">Our Work</h1>
        <p className="mt-3 text-muted">Completed PVC interior projects by Forma PVC Studio.</p>
      </header>
      {projects.length ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5">
          {projects.map((project) => <DesignCard key={project.slug} project={project} />)}
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-soft p-5 md:p-8">
          <p>{categorySlug || query ? "No completed projects match this search." : "Completed projects have yet to be published."}</p>
          <Link href="/designs" className="mt-2 inline-flex min-h-11 items-center font-semibold text-action">
            Browse design ideas
          </Link>
        </div>
      )}
    </section>
  );
}
