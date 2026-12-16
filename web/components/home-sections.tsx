import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Armchair,
  BedDouble,
  Columns3,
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
import { buttonClass, SectionHeading } from "./ui";
import { SiteFaq } from "./site-faq";
import { InteriorShowcase } from "./interior-showcase";
import { LifestyleShowcase } from "./lifestyle-showcase";
import { RoomGallery } from "./room-gallery";
import { HorizontalGallery } from "./horizontal-gallery";
import { CategoryCollection } from "./category-collection";
import { DesignReel } from "./design-reel";
import { StoryPhotos } from "./story-photos";
import {
  BrandVideo,
  BeforeAfter,
  HomeMotion,
  HeroMedia,
  OfferCountdown,
  type Comparison,
} from "./home-media";
import { DesignCard } from "./design-card";
import { TrendingDesigns } from "./trending-designs";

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
  Icon,
}: {
  feature: Feature;
  Icon: typeof BedDouble;
}) {
  return (
    <Link
      href={feature.href}
      className="lifestyle-promo rounded-lg"
    >
      <div className="lifestyle-promo-photo">
        <Photo image={feature.image} sizes="(max-width: 639px) 55vw, 320px" />
      </div>
      <div className="lifestyle-promo-copy">
        <Icon className="lifestyle-promo-icon" size={38} aria-hidden />
        <h3>{feature.title}</h3>
        <p>{feature.caption}</p>
        <span className="lifestyle-promo-link">
          Explore designs <ArrowRight size={15} aria-hidden />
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
  const projects = data?.projects?.length ? data.projects : initialProjects;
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
          <HeroMedia />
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
      <CategoryCollection categories={categories.map((category) => {
        if (category.id === "wall-panels") {
          return { ...category, image: homepageWallPanel };
        }
        if (category.id === "study-tables" && category.image.src === photos.wardrobe.src) {
          return { ...category, image: photos.study };
        }
        return category;
      })} />

      <InteriorShowcase />

      <section
        className="site-container mt-8 pb-8 md:mt-14 md:pb-14"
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
        <LifestyleShowcase />
        <HorizontalGallery label="room ideas" layout="promos" mobilePeek>
          {homeContent.promotions.map((feature, index) => (
            <Promo key={feature.title} feature={feature} Icon={[BedDouble, Armchair, Columns3][index] ?? Columns3} />
          ))}
        </HorizontalGallery>
      </section>

      <section
        id="project-walkthroughs"
        className="site-container scroll-mt-28 pb-4 pt-8 md:pt-11"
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
          <div className="mx-auto max-w-[1240px]">
            <HorizontalGallery label="featured designs" compact mobilePeek>
              {featured.map((project) => (
                <DesignCard key={project.slug} project={project} />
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
      <SiteFaq items={data?.faqs} />
    </>
  );
}
