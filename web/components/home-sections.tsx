import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  DraftingCompass,
  Hammer,
  ShieldCheck,
  Star,
  UsersRound,
} from "lucide-react";
import { content, type InteriorImage } from "@/lib/content";
import {
  homeContent,
  homepageWallPanel,
  initialProjects,
  photos,
  type Project,
} from "@/lib/home-content";
import { Accordion, buttonClass, SectionHeading } from "./ui";
import { Carousel } from "./carousel";
import { RoomGallery } from "./room-gallery";
import { HorizontalGallery } from "./horizontal-gallery";
import { CategoryCollection } from "./category-collection";
import { DesignReel } from "./design-reel";
import { StoryPhotos } from "./story-photos";
import {
  BrandVideo,
  BeforeAfter,
  HomeMotion,
  OfferCountdown,
  type Comparison,
} from "./home-media";
import { DesignCard, TrendingDesigns } from "./trending-designs";

type Feature = {
  title: string;
  caption: string;
  image: InteriorImage;
  href: string;
};
export type HomeReview = {
  id: string;
  name: string;
  city: string;
  rating: number;
  text: string;
  imageUrl: string | null;
  reviewedAt: string;
};
export type PublishedBanner = {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  link: string | null;
  slot: string;
  endsAt: string | null;
};
export type HomepageData = {
  categories?: { slug: string; name: string; imageUrl: string | null }[];
  projects?: Project[];
  comparisons?: Comparison[];
  reviews?: HomeReview[];
  banners?: PublishedBanner[];
  faqs?: { question: string; answer: string }[];
  settings?: Record<string, unknown>;
};

function Photo({
  image,
  sizes = "100vw",
  priority = false,
}: {
  image: InteriorImage;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      fill
      sizes={sizes}
      preload={priority}
      unoptimized={!image.src.startsWith("/designs/")}
      className="object-cover"
    />
  );
}

function Promo({
  feature,
  landscape = false,
}: {
  feature: Feature;
  landscape?: boolean;
}) {
  return (
    <Link
      href={feature.href}
      className={`relative isolate flex items-center overflow-hidden rounded-lg bg-navy px-5 py-4 text-white md:px-8 ${landscape ? "aspect-[2.03]" : "aspect-[2.2]"}`}
    >
      <div className="absolute inset-0 -z-20">
        <Photo image={feature.image} sizes="(max-width: 767px) 100vw, 560px" />
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/85 via-black/45 to-transparent" />
      <div className="max-w-[75%]">
        <h3 className="text-lg font-medium leading-tight md:text-[26px]">
          {feature.title}
        </h3>
        <p className="mt-1 max-w-52 text-xs leading-relaxed text-white/95 md:text-sm">
          {feature.caption}
        </p>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-foreground">
          Explore designs <ArrowRight size={13} aria-hidden />
        </span>
      </div>
    </Link>
  );
}

function Story({
  title,
  caption,
  primary,
  secondary,
  alternate,
  href,
  reverse = false,
}: {
  title: string;
  caption: string;
  primary: InteriorImage;
  secondary: InteriorImage;
  alternate?: InteriorImage;
  href: string;
  reverse?: boolean;
}) {
  return (
    <section className="site-container py-7 md:py-14" data-reveal>
      <div
        className={`grid items-center gap-2 rounded-card md:gap-9 md:px-6 lg:gap-14 lg:px-8 ${reverse ? "bg-panel p-3 md:grid-cols-[1.6fr_1fr] md:py-10" : "md:grid-cols-[1fr_1.55fr]"}`}
      >
        <div
          className={`relative aspect-[4/3] overflow-hidden rounded-card ${reverse ? "" : "md:order-2"}`}
        >
          <Photo image={primary} sizes="(max-width: 767px) 100vw, 785px" />
        </div>
        <div className="relative mx-auto -mt-14 w-full max-w-[420px] px-3 text-center md:mt-0 md:px-0">
          <StoryPhotos
            images={alternate ? [secondary, alternate] : [secondary]}
          />
          <h2 className="mt-4 text-sm font-medium uppercase tracking-wider md:mt-6 md:text-lg">
            {title}
          </h2>
          <p className="mx-auto mt-1 max-w-xs text-sm text-muted">{caption}</p>
          <Link
            href={href}
            className="mt-1 inline-flex min-h-10 items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-action underline underline-offset-4"
          >
            Explore designs <ArrowRight size={13} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function HomeSections({ data }: { data?: HomepageData }) {
  const projects = data?.projects ?? initialProjects;
  const featured = projects.filter((project) => project.featured);
  const banners = data?.banners ?? [];
  const validOffers = banners.filter(
    (banner) => banner.slot === "offer" && banner.endsAt,
  );
  const publishedHero = banners.find((banner) => banner.slot === "hero");
  const hero = publishedHero
    ? { title: publishedHero.title, description: publishedHero.subtitle }
    : homeContent.heroes[0];
  const categories = data?.categories?.length
    ? data.categories.map((category) => ({
        id: category.slug,
        name: category.name,
        image: category.imageUrl
          ? { src: category.imageUrl, alt: category.name }
          : (homeContent.categories.find((item) => item.id === category.slug)
              ?.image ?? photos.finishes),
      }))
    : homeContent.categories;
  const logos = Array.isArray(data?.settings?.materialLogos)
    ? data.settings.materialLogos.filter(
        (logo): logo is { name: string; url: string } =>
          !!logo &&
          typeof logo.name === "string" &&
          typeof logo.url === "string" &&
          /^https?:\/\/|^\/uploads\//.test(logo.url),
      )
    : [];
  const videoUrl =
    typeof data?.settings?.videoUrl === "string"
      ? data.settings.videoUrl
      : undefined;

  return (
    <>
      <HomeMotion />
      <div className="flex flex-col">
        <section
          className="video-hero relative isolate order-1 flex min-h-svh w-full items-end overflow-hidden bg-navy pb-16 pt-48 text-white md:items-center md:pb-24 md:pt-44"
          aria-label="Featured PVC services"
        >
          <video
            className="pointer-events-none absolute inset-0 -z-20 size-full object-cover"
            src="/designs/hero/interiors-loop.mp4"
            poster="/designs/hero/interiors-poster.webp"
            autoPlay
            muted
            playsInline
            loop
            preload="metadata"
            aria-hidden
          />
          <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/45 to-black/15 md:bg-linear-to-r md:from-black/85 md:via-black/45 md:to-black/10" />
          <div className="site-container">
            <div className="max-w-[620px] px-3 md:px-5">
              <p className="mb-3 text-xs font-bold uppercase tracking-[.23em] text-white/90 md:mb-5">
                Premium PVC Interiors
              </p>
              <h2 className="font-display text-[clamp(2.5rem,6vw,5.25rem)] leading-[1.02] tracking-[-.035em]">
                {hero.title}
              </h2>
              {hero.description && (
                <p className="mt-4 max-w-md text-base leading-relaxed text-white/95 md:text-lg">
                  {hero.description}
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-4 md:mt-8">
                <Link href="/quote" className={buttonClass()}>
                  Get Free Quote <ArrowRight size={17} aria-hidden />
                </Link>
                <Link
                  href="/designs"
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4"
                >
                  Explore designs <ArrowRight size={15} aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </section>
        <div className="site-container order-2">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 rounded-card bg-soft px-3 py-3 text-center text-xs font-bold md:py-4 md:text-sm">
            <Link href="/quote?intent=visit" className="text-action">
              Request a site visit
            </Link>
            <span>Made-to-measure designs</span>
            <span>Choose your PVC finish</span>
            {validOffers.map((banner) => (
              <OfferCountdown
                key={banner.id}
                title={banner.title}
                href={banner.link ?? "/quote"}
                endsAt={banner.endsAt!}
              />
            ))}
          </div>
        </div>
      </div>
      <CategoryCollection categories={categories.map((category) =>
        category.id === "wall-panels" ? { ...category, image: homepageWallPanel } : category
      )} />

      <section className="bg-soft py-7 md:py-10" data-reveal>
        <div className="site-container [--container-width:1242px]">
          <SectionHeading title="PVC Interior Ideas" />
          <div className="md:hidden">
            <Carousel label="PVC interior ideas">
              {homeContent.features.map((feature) => (
                <Promo key={feature.title} feature={feature} />
              ))}
            </Carousel>
          </div>
          <div className="hidden grid-cols-2 gap-3 md:grid">
            {homeContent.features.map((feature) => (
              <Promo key={feature.title} feature={feature} />
            ))}
          </div>
        </div>
      </section>

      <section
        className="site-container pb-8 pt-6 md:pb-[72px] md:pt-8"
        data-reveal
        aria-labelledby="explore-work-heading"
        data-scroll-align
      >
        <div className="grid overflow-hidden rounded-card bg-navy text-white shadow-sm md:grid-cols-[55%_45%]">
          <div className="relative aspect-[1.8] md:aspect-auto md:min-h-[clamp(320px,37.8vw,530px)]">
            <Photo
              image={photos.living}
              sizes="(max-width: 767px) 100vw, (max-width: 1424px) 55vw, 770px"
            />
          </div>
          <div className="flex flex-col items-center justify-center bg-linear-to-br from-[#1c3041] to-navy px-6 py-8 text-center md:px-9">
            <p className="text-xs font-medium uppercase tracking-[.2em] text-white/90">
              Forma PVC Studio
            </p>
            <h2
              id="explore-work-heading"
              className="mt-3 text-2xl font-medium md:text-[28px]"
            >
              Explore Our PVC Work
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/90">
              See how wall panels, lighting and fitted storage come together.
              Plan a site visit to discuss finishes and measurements for your
              home.
            </p>
            <Link
              href="/quote?intent=visit"
              className={`${buttonClass()} mt-5 md:min-h-[50px] md:px-7`}
            >
              <CalendarDays size={18} aria-hidden /> Request a Site Visit
            </Link>
            <Link
              href="/work"
              className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm underline underline-offset-4"
            >
              Browse our work <ArrowRight size={14} aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section
        className="site-container pb-8 md:pb-14"
        aria-labelledby="room-heading"
        data-reveal
      >
        <SectionHeading
          id="room-heading"
          title="PVC Interiors for Every Room"
          subtitle="Explore finishes and furniture for the rooms you use most."
        />
        <div className="lg:mx-5">
          <RoomGallery>
            {homeContent.rooms.map((room) => (
              <Link
                href={`/designs?category=${room.category}`}
                key={room.name}
                className="room-card group block min-w-0 text-center"
              >
                <div className="room-photo relative bg-panel">
                  <Photo
                    image={room.image}
                    sizes="(max-width: 639px) 65vw, (max-width: 1023px) 48vw, 350px"
                  />
                </div>
                <h3 className="mt-4 text-sm uppercase tracking-wide text-foreground">
                  {room.name}
                </h3>
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-action underline underline-offset-4">
                  Explore Now
                </span>
              </Link>
            ))}
          </RoomGallery>
        </div>
      </section>

      <section
        className="site-container"
        aria-label="Brand video"
        data-scroll-align
      >
        <BrandVideo src={videoUrl} />
      </section>
      <TrendingDesigns projects={projects} />

      <section
        className="site-container pb-4 pt-5 md:pt-10"
        aria-labelledby="lifestyle-heading"
        data-reveal
      >
        <div className="relative isolate mb-3.5 grid aspect-[1.25] min-h-48 place-items-end overflow-hidden rounded-lg bg-navy text-white md:aspect-[2.23]">
          <div className="absolute inset-0 -z-20">
            <Photo
              image={photos.living}
              sizes="(max-width: 1424px) 100vw, 1400px"
            />
          </div>
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-transparent to-transparent" />
          <div className="w-full px-4 pb-3 text-center md:pb-6">
            <h2
              id="lifestyle-heading"
              className="text-xl font-medium uppercase tracking-wide md:text-3xl"
            >
              Designed for Everyday Living
            </h2>
            <p className="mt-1 text-xs text-white/95 md:text-base">
              Find finishes and features that suit the way you use your home.
            </p>
            <Link
              href="/designs"
              className="inline-flex min-h-10 items-center gap-1.5 text-xs font-medium uppercase underline underline-offset-4 md:text-sm"
            >
              Explore designs <ArrowRight size={14} aria-hidden />
            </Link>
          </div>
        </div>
        <HorizontalGallery label="room ideas" layout="promos">
          {homeContent.promotions.map((feature) => (
            <Promo key={feature.title} feature={feature} landscape />
          ))}
        </HorizontalGallery>
      </section>

      <section
        className="site-container pb-4 pt-8 md:pt-11"
        aria-labelledby="reels-heading"
        data-reveal
      >
        <SectionHeading id="reels-heading" title="See Before You Choose" />
        <HorizontalGallery label="project walkthroughs" layout="reels">
          {[
            {
              file: "hidden-doors",
              title: "Hidden door walkthrough",
              category: "wall-panels",
            },
            {
              file: "kitchen-tour",
              title: "Kitchen and ceiling tour",
              category: "modular-kitchens",
            },
            {
              file: "fitted-wardrobe",
              title: "Fitted wardrobe walkthrough",
              category: "wardrobes",
            },
            {
              file: "olive-wardrobe",
              title: "Olive wardrobe walkthrough",
              category: "wardrobes",
            },
            {
              file: "bedroom-tour",
              title: "Bedroom and headboard tour",
              category: "beds",
            },
            {
              file: "kitchen-lighting",
              title: "Modular kitchen lighting",
              category: "modular-kitchens",
            },
          ].map(({ file, title, category }) => (
            <DesignReel
              key={file}
              src={`/designs/reels/${file}.mp4`}
              poster={`/designs/reels/${file}.webp`}
              title={title}
              category={category}
            />
          ))}
        </HorizontalGallery>
      </section>

      <Story
        title="Pull Up a Chair"
        caption="Plan your table around the space and the people who use it."
        primary={photos.table}
        secondary={photos.table}
        alternate={photos.finishes}
        href="/designs?category=dining-tables"
      />
      <section className="site-container pb-9 md:pb-13" data-reveal>
        <SectionHeading
          title={`The Values That Define ${content.brand}`}
          subtitle="From the first measurements to the final fit."
        />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:mx-10 lg:gap-6">
          {homeContent.values.map(({ title, image }, index) => {
            const Icon = [UsersRound, Hammer, DraftingCompass, ShieldCheck][
              index
            ];
            return (
              <article
                key={title}
                className="group relative isolate flex aspect-[.72] max-h-[510px] items-end overflow-hidden rounded-card bg-navy text-white lg:aspect-[.62]"
              >
                <div className="absolute inset-0 -z-20 transition-transform duration-500 group-hover:scale-[1.04]">
                  <Photo image={image} sizes="(max-width: 767px) 50vw, 312px" />
                </div>
                <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 to-transparent" />
                <div className="grid w-full justify-items-center gap-2 px-2 pb-4 text-center md:pb-6">
                  <Icon size={21} strokeWidth={1.6} aria-hidden />
                  <h3 className="text-xs font-medium uppercase tracking-[.08em] md:text-base">
                    {title}
                  </h3>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <Story
        title="Where Every Day Begins"
        caption="Explore fitted wardrobes and storage beds for your bedroom."
        primary={photos.bed}
        secondary={photos.wardrobe}
        alternate={photos.bed}
        href="/designs?category=beds"
        reverse
      />
      <BeforeAfter items={data?.comparisons ?? []} />
      {!!featured.length && (
        <section className="site-container py-9 md:py-13" data-reveal>
          <SectionHeading title="Featured Design Picks" />
          <div className="grid grid-cols-2 gap-2 md:hidden">
            {featured.slice(0, 2).map((project) => (
              <DesignCard key={project.slug} project={project} compact />
            ))}
          </div>
          <div className="mx-auto hidden max-w-[1240px] md:block">
            <HorizontalGallery label="featured designs" compact>
              {featured.map((project) => (
                <DesignCard key={project.slug} project={project} compact />
              ))}
            </HorizontalGallery>
          </div>
        </section>
      )}
      {!!logos.length && (
        <section className="site-container py-9">
          <SectionHeading title="Materials We Trust" />
          <div
            className="logo-window overflow-hidden"
            aria-label="Material brands"
          >
            {[0, 1].map((row) => (
              <div
                key={row}
                className={`logo-track flex w-max items-center gap-4 py-2 ${row ? "logo-track-reverse" : ""}`}
              >
                {[...logos, ...logos].map((logo, index) => (
                  <div
                    className="relative h-16 w-36 rounded border border-line bg-white"
                    key={index}
                    aria-hidden={index >= logos.length}
                  >
                    <Image
                      src={logo.url}
                      alt={index < logos.length ? logo.name : ""}
                      fill
                      unoptimized
                      sizes="144px"
                      className="object-contain p-3"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}
      {!!data?.reviews?.length && (
        <section className="bg-soft py-8 md:py-12">
          <div className="site-container">
            <SectionHeading title="Their Words, Our Pride" />
            <HorizontalGallery label="customer reviews">
              {data.reviews.map((review) => (
                <article
                  key={review.id}
                  className="overflow-hidden rounded-card bg-white"
                >
                  {review.imageUrl && (
                    <div className="relative aspect-square">
                      <Photo
                        image={{
                          src: review.imageUrl,
                          alt: `Project shared by ${review.name}`,
                        }}
                        sizes="360px"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="font-bold">
                      {review.name}, {review.city}
                    </h3>
                    <p
                      className="mt-1 flex gap-0.5 text-action"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star
                          key={index}
                          size={15}
                          fill={index < review.rating ? "currentColor" : "none"}
                          aria-hidden
                        />
                      ))}
                    </p>
                    <time
                      className="text-xs text-muted"
                      dateTime={review.reviewedAt}
                    >
                      {new Date(review.reviewedAt).toLocaleDateString("en-IN", {
                        timeZone: "UTC",
                      })}
                    </time>
                    <p className="mt-2 text-sm">{review.text}</p>
                  </div>
                </article>
              ))}
            </HorizontalGallery>
            <div className="text-center">
              <Link className={buttonClass("outline")} href="/reviews">
                View All Reviews
              </Link>
            </div>
          </div>
        </section>
      )}
      <section id="faq" className="forma-faq" aria-labelledby="faq-heading">
        <div className="site-container forma-faq-layout">
          <div className="forma-faq-intro">
            <p className="forma-faq-label">FAQs</p>
            <h2 id="faq-heading" className="font-display">
              Frequently Asked <em>Questions</em>
            </h2>
            <p>Find answers about PVC interiors, materials and installation.</p>
            <Link href="/contact" className="forma-faq-contact">
              Contact Us <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
          <Accordion items={data?.faqs?.length ? data.faqs : homeContent.faqs} />
        </div>
      </section>
    </>
  );
}
