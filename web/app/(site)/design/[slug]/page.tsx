import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Carousel } from "@/components/carousel";
import { QuoteForm } from "@/components/quote-form";
import { findProject } from "@/lib/catalog";

const getDesign = cache(findProject);

export async function generateMetadata({
  params,
}: PageProps<"/design/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getDesign(slug);
  if (!project)
    return { title: "Design unavailable", robots: { index: false } };
  return {
    title: project.name,
    description: project.description,
    openGraph: {
      title: project.name,
      description: project.description,
      images: [project.image.src],
    },
  };
}

export default async function DesignDetail({
  params,
}: PageProps<"/design/[slug]">) {
  const { slug } = await params;
  const project = await getDesign(slug);
  if (!project) notFound();
  const gallery = [project.image, ...(project.gallery ?? [])];
  return (
    <div className="site-container py-7 md:py-11">
      <Link
        href={`/designs?category=${project.categorySlug}`}
        className="text-sm font-bold text-action"
      >
        <ArrowLeft size={14} className="mr-1 inline" aria-hidden /> Back to
        designs
      </Link>
      <div className="mt-5 grid items-start gap-6 md:grid-cols-[1.3fr_1fr] md:gap-10">
        <div className="min-w-0">
          <Carousel label="Project photos">
            {gallery.map((image, index) => (
              <div
                key={`${image.src}-${index}`}
                className="relative aspect-[4/3] overflow-hidden rounded-card bg-panel"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 767px) 100vw, 650px"
                  unoptimized={!image.src.startsWith("/designs/")}
                  className="object-cover"
                />
              </div>
            ))}
          </Carousel>
        </div>
        <div>
          {project.sample && (
            <p className="mb-1 text-xs font-bold uppercase text-action">
              Design concept
            </p>
          )}
          <h1 className="text-2xl font-semibold leading-tight md:text-[38px]">
            {project.name}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {project.description}
          </p>
          {project.startingPrice != null && (
            <p className="mt-3 font-bold">
              Starting ₹
              {new Intl.NumberFormat("en-IN").format(project.startingPrice)} /
              sq ft
            </p>
          )}
          <section className="mt-5 rounded-card border border-line bg-panel p-4 md:p-5">
            <h2 className="text-lg font-semibold">Design details</h2>
            {!!Object.keys(project.specifications ?? {}).length ? (
              <dl className="mt-2 divide-y divide-line">
                {Object.entries(project.specifications ?? {}).map(
                  ([label, value]) => (
                    <div
                      key={label}
                      className="grid grid-cols-2 gap-4 py-2 text-sm"
                    >
                      <dt className="font-bold">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ),
                )}
              </dl>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Share your room measurements and preferred finish so we can
                confirm the options for your space.
              </p>
            )}
          </section>
          <section className="mt-6">
            <h2 className="mb-3 text-xl font-bold">Get a free quote</h2>
            <QuoteForm
              category={project.categorySlug}
              project={project.slug}
              prefix="design-quote"
            />
          </section>
        </div>
      </div>
    </div>
  );
}
