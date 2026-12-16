import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { mediaUrl } from "@/lib/api";
import { getCategories } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "PVC Interior Services",
  description: "Explore made-to-measure PVC wall panels, ceilings, wardrobes, modular kitchens and furniture. Request a quote for your space.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const services = await getCategories();

  return (
    <div className="site-container py-10 md:py-16">
      <header className="mb-8 max-w-2xl">
        <h1 className="font-display text-4xl md:text-6xl">PVC Interior Services</h1>
        <p className="mt-3 text-muted">
          Explore made-to-measure interiors and request a quote for the work you need.
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map(({ slug, name, description, imageUrl }) => (
          <section key={slug} id={slug} className="flex scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-line bg-soft">
            {imageUrl && (
              <div className="relative aspect-[16/9]">
                <Image
                  src={mediaUrl(imageUrl)}
                  alt=""
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  unoptimized={!imageUrl.startsWith("/designs/")}
                  className="object-cover"
                />
              </div>
            )}
            <div className="flex flex-1 flex-col p-4">
              <h2 className="font-heading text-xl font-semibold">{name}</h2>
              <p className="mt-1 flex-1 text-sm text-muted">{description}</p>
              {slug === "wall-panels" && (
                <Link href="/designs?category=wall-panels" className="mt-2 inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-action">
                  Browse Wall Panels <ArrowRight size={16} aria-hidden />
                </Link>
              )}
              <Link
                href={`/quote?category=${encodeURIComponent(slug)}`}
                aria-label={`Request a quote for ${name}`}
                className="forma-button-detail mt-2 inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-action"
              >
                Request a quote <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
