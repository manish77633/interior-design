import type { Metadata } from "next";
import { getCatalog } from "@/lib/catalog";
import { DesignCard } from "@/components/trending-designs";
import Link from "next/link";
import { buttonClass } from "@/components/ui";

export const metadata: Metadata = { title: "Our Work" };
export default async function WorkPage() {
  const { items } = await getCatalog();
  const completed = items.filter((item) => !item.sample);
  return (
    <div className="site-container py-9 md:py-12">
      <h1 className="text-3xl font-extrabold">Our Work</h1>
      <p className="mb-5 mt-2 text-sm text-muted">
        {completed.length
          ? "Browse completed PVC interior work."
          : "Explore design concepts while completed project photos are being added."}
      </p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {(completed.length ? completed : items).map((project) => (
          <DesignCard key={project.slug} project={project} />
        ))}
      </div>
      <Link href="/designs" className={`${buttonClass("outline")} mt-6`}>
        View all designs
      </Link>
    </div>
  );
}
