import type { Metadata } from "next";
import { PortfolioPage } from "@/components/portfolio-page";
import { getCategories } from "@/lib/catalog";

export async function generateMetadata({ searchParams }: PageProps<"/designs">): Promise<Metadata> {
  const { category, q } = await searchParams;
  const selected = typeof category === "string"
    ? (await getCategories()).find(({ slug }) => slug === category)
    : undefined;
  return {
    title: selected ? `${selected.name} Design Ideas` : "PVC Design Ideas",
    description: selected?.description ??
      "Browse wall panels, ceilings, wardrobes, modular kitchens and custom PVC furniture by category.",
    alternates: { canonical: selected ? `/designs?category=${encodeURIComponent(selected.slug)}` : "/designs" },
    ...(q || (category && !selected) ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Designs({ searchParams }: PageProps<"/designs">) {
  return <PortfolioPage route="/designs" params={await searchParams} />;
}
