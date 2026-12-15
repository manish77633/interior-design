import type { Metadata } from "next";
import { PortfolioPage } from "@/components/portfolio-page";

export const metadata: Metadata = { title: "Our Work" };
export default async function WorkPage({ searchParams }: PageProps<"/work">) {
  return <PortfolioPage route="/work" params={await searchParams} />;
}
