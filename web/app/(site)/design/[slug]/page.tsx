import { ArrowLeft, ArrowRight, Check, Ruler, SwatchBook } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Carousel } from "@/components/carousel";
import { QuoteForm } from "@/components/quote-form";
import { DesignCard } from "@/components/trending-designs";
import { ProductDetails } from "@/components/product-details";
import { findProject, getCatalog } from "@/lib/catalog";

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
  const gallery = Array.from(
    new Map(
      [project.image, ...(project.gallery ?? [])].map((photo) => [
        photo.src,
        photo,
      ]),
    ).values(),
  );
  const categoryHref = `/designs?category=${project.categorySlug}`;
  const category = await getCatalog(project.categorySlug);
  const related = new Map(
    category.items
      .filter((item) => item.slug !== slug)
      .map((item) => [item.slug, item]),
  );
  if (related.size < 4) {
    const other = await getCatalog();
    for (const item of other.items) {
      if (item.slug !== slug && !related.has(item.slug))
        related.set(item.slug, item);
      if (related.size >= 4) break;
    }
  }
  const specifications = Object.entries(project.specifications ?? {});

  return (
    <div className="product-detail">
      <div className="site-container product-inner">
        <Link href={categoryHref} className="product-back">
          <ArrowLeft size={17} aria-hidden /> Back to Designs
        </Link>
        <div className="product-columns">
          <div className="min-w-0">
            <div className="product-heading">
              {project.sample && <p>Design concept</p>}
              <h1 className="font-display">{project.name}</h1>
              {project.startingPrice != null && (
                <span>
                  Starting ₹
                  {new Intl.NumberFormat("en-IN").format(project.startingPrice)}{" "}
                  / sq ft
                </span>
              )}
            </div>
            <Carousel
              label="Project photos"
              thumbnails={gallery.map((image) => (
                <Image
                  key={image.src}
                  src={image.src}
                  alt=""
                  fill
                  sizes="110px"
                  unoptimized={!image.src.startsWith("/designs/")}
                  className="object-cover"
                />
              ))}
            >
              {gallery.map((image) => (
                <div key={image.src} className="product-photo">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(max-width: 1023px) 100vw, 720px"
                    unoptimized={!image.src.startsWith("/designs/")}
                    className={
                      ["tv-units", "wall-panels"].includes(project.categorySlug)
                        ? "object-contain"
                        : "object-cover"
                    }
                  />
                </div>
              ))}
            </Carousel>

            <ProductDetails
              panels={[
                {
                  label: "Overview",
                  content: (
                    <>
                      <p>{project.description}</p>
                      <div className="product-highlights">
                        <div>
                          <h2>
                            <Ruler size={21} aria-hidden /> Design planning
                          </h2>
                          <ul>
                            <li>
                              <Check size={16} aria-hidden /> Share your room
                              measurements
                            </li>
                            <li>
                              <Check size={16} aria-hidden /> Discuss your
                              layout and finish
                            </li>
                            <li>
                              <Check size={16} aria-hidden /> Get an estimate
                              for your design
                            </li>
                          </ul>
                        </div>
                        <div>
                          <h2>
                            <SwatchBook size={21} aria-hidden /> Finish
                            inspiration
                          </h2>
                          <div className="product-swatches">
                            {["Walnut", "Oak", "Sand", "Grey"].map((name) => (
                              <span key={name}>
                                <i data-finish={name} aria-hidden />
                                {name}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  ),
                },
                {
                  label: "Specifications",
                  content: specifications.length ? (
                    <dl className="product-specs">
                      {specifications.map(([label, value]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p>
                      Share your room measurements so we can discuss sizing and
                      installation for this design.
                    </p>
                  ),
                },
                {
                  label: "Material & Finish",
                  content: (
                    <p>
                      Tell us which colours or textures you prefer. We’ll
                      confirm suitable finishes for your space during the
                      consultation.
                    </p>
                  ),
                },
                {
                  label: "Care & Maintenance",
                  content: (
                    <p>
                      Care depends on the panel and finish you choose. Ask for
                      the manufacturer’s cleaning instructions when selecting
                      your finish.
                    </p>
                  ),
                },
              ]}
            />
            <div className="product-consultation">
              <div>
                <strong>Want a customised design?</strong>
                <p>
                  Share your room details for a quote tailored to your space.
                </p>
              </div>
              <Link href="#design-enquiry">
                Start your enquiry <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
          </div>

          <section
            id="design-enquiry"
            className="product-quote"
            aria-labelledby="product-quote-title"
          >
            <h2 id="product-quote-title" className="font-display">
              Get a Custom <em>Quote</em>
            </h2>
            <p>
              Share your requirements and we’ll get back to you with a
              personalised estimate.
            </p>
            <QuoteForm
              category={project.categorySlug}
              project={project.slug}
              prefix="design-quote"
              stepped
            />
          </section>
        </div>

        {related.size > 0 && (
          <section
            className="product-related"
            aria-labelledby="related-designs"
          >
            <header>
              <h2 id="related-designs" className="font-display">
                Related Designs
              </h2>
              <Link href={categoryHref}>
                View category <ArrowRight size={16} aria-hidden />
              </Link>
            </header>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
              {Array.from(related.values())
                .slice(0, 4)
                .map((item) => (
                  <DesignCard key={item.slug} project={item} compact />
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
