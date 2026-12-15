import type { Metadata } from "next";
import { PortfolioPage } from "@/components/portfolio-page";

export const metadata: Metadata = {
  title: "PVC Designs",
  description:
    "Browse wall panels, ceilings, wardrobes, modular kitchens and custom PVC furniture by category.",
};

export default async function Designs({ searchParams }: PageProps<"/designs">) {
  return <PortfolioPage route="/designs" params={await searchParams} />;
}
