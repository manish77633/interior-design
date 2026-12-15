"use client";

import { MoveHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { InteriorImage } from "@/lib/content";
import { photos } from "@/lib/home-content";
import Link from "next/link";

export type Comparison = {
  id: string;
  category: string;
  title: string;
  beforeUrl: string;
  afterUrl: string;
};

export function HeroMedia() {
  const poster = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!loaded) return;
    const allowMotion = matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const connection = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    let timer: number | undefined;
    function schedule() {
      window.clearTimeout(timer);
      const slowConnection = connection?.effectiveType?.endsWith("2g") || connection?.effectiveType === "3g";
      if (!allowMotion.matches || connection?.saveData || slowConnection) {
        setShowVideo(false);
        setPlaying(false);
        return;
      }
      timer = window.setTimeout(() => {
        if ((poster.current?.getBoundingClientRect().bottom ?? 0) > 0) setShowVideo(true);
      }, 600);
    }
    schedule();
    allowMotion.addEventListener("change", schedule);
    return () => {
      window.clearTimeout(timer);
      allowMotion.removeEventListener("change", schedule);
    };
  }, [loaded]);

  const mediaClass = "pointer-events-none absolute inset-0 -z-20 size-full object-cover";
  return (
    <>
      <Image ref={poster} src="/designs/hero/interiors-poster.webp" alt="" fill sizes="100vw" preload className={mediaClass} onLoad={() => setLoaded(true)} />
      {showVideo && (
        <video
          className={`${mediaClass}${playing ? "" : " opacity-0"}`}
          src="/designs/hero/interiors-loop.mp4"
          autoPlay muted playsInline loop preload="none" aria-hidden
          onPlaying={() => setPlaying(true)}
          onError={() => { setShowVideo(false); setPlaying(false); }}
        />
      )}
    </>
  );
}

export function HomeMotion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      document.querySelectorAll("[data-reveal]").forEach((node) => {
        if (node.getBoundingClientRect().top < innerHeight) return;
        gsap.from(node, {
          y: 16,
          duration: 0.45,
          clearProps: "transform",
          scrollTrigger: { trigger: node, start: "top 93%", once: true },
        });
      });
      document.querySelectorAll("[data-image-reveal]").forEach((node) => {
        if (node.getBoundingClientRect().top < innerHeight) return;
        gsap.from(node, {
          clipPath: "inset(4% 0 4% 0)",
          duration: 0.5,
          clearProps: "clipPath",
          scrollTrigger: { trigger: node, start: "top 94%", once: true },
        });
      });
    });
    return () => media.revert();
  }, []);
  return null;
}

export function OfferCountdown({
  title,
  href,
  endsAt,
}: {
  title: string;
  href: string;
  endsAt: string;
}) {
  const [remaining, setRemaining] = useState<number>();
  useEffect(() => {
    const end = new Date(endsAt).getTime();
    if (!Number.isFinite(end)) return;
    const update = () =>
      setRemaining(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    const ticker = setInterval(update, 1000);
    const initial = setTimeout(update, 0);
    return () => {
      clearInterval(ticker);
      clearTimeout(initial);
    };
  }, [endsAt]);
  if (remaining === 0) return null;
  const seconds = remaining ?? 0;
  const days = Math.floor(seconds / 86400);
  const time = [
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
  return (
    <Link href={href} className="text-action">
      {title}
      {remaining !== undefined && (
        <span className="ml-2 tabular-nums">
          {days > 0 && `${days}d `}
          {time}
        </span>
      )}
    </Link>
  );
}

export function BrandVideo({
  src = "/designs/finish-study.mp4",
  poster = photos.living.src,
}: {
  src?: string;
  poster?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const concept = src === "/designs/finish-study.mp4";
  useEffect(() => {
    const element = video.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) element.pause();
        else void element.play().catch(() => {});
      },
      { threshold: 0.3 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <figure className="relative isolate overflow-hidden rounded-card bg-navy text-white">
      <video
        ref={video}
        src={src}
        poster={poster}
        muted
        playsInline
        loop
        preload="none"
        aria-label={
          concept
            ? "Animated PVC design concept reel"
            : "PVC interior project video"
        }
        className="block aspect-[2.05] min-h-48 w-full object-cover md:aspect-[2.463]"
      />
    </figure>
  );
}

function CompareImage({ src, alt }: InteriorImage) {
  return (
    <Image
      src={src}
      alt={alt}
      unoptimized
      fill
      sizes="(max-width: 768px) 100vw, 1160px"
      className="object-cover"
    />
  );
}

function ComparisonSlider({ item }: { item: Comparison }) {
  const [position, setPosition] = useState(50);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = stage.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const value = { amount: 50 };
    let demo: gsap.core.Tween | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        demo = gsap.to(value, {
          amount: 73,
          duration: 0.65,
          yoyo: true,
          repeat: 1,
          onUpdate: () => setPosition(Math.round(value.amount)),
        });
      },
      { threshold: 0.65 },
    );
    observer.observe(node);
    const stopDemo = () => {
      observer.disconnect();
      demo?.kill();
    };
    node.addEventListener("pointerdown", stopDemo);
    node.addEventListener("focusin", stopDemo);
    return () => {
      stopDemo();
      node.removeEventListener("pointerdown", stopDemo);
      node.removeEventListener("focusin", stopDemo);
    };
  }, []);
  return (
    <div
      ref={stage}
      className="relative aspect-[16/10] overflow-hidden rounded-card bg-panel md:aspect-[2.5]"
      style={{ "--split": `${position}%` } as CSSProperties}
    >
      <CompareImage
        src={item.afterUrl}
        alt={`${item.title}, after installation`}
      />
      <div
        className="absolute inset-0"
        style={{ clipPath: "inset(0 calc(100% - var(--split)) 0 0)" }}
      >
        <CompareImage
          src={item.beforeUrl}
          alt={`${item.title}, before installation`}
        />
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-[var(--split)] grid w-0.5 place-items-center bg-white">
        <span className="grid size-10 -translate-x-1/2 place-items-center rounded-full bg-white text-lg shadow">
          <MoveHorizontal size={18} aria-hidden />
        </span>
      </div>
      <span className="absolute left-3 top-3 rounded bg-black/75 px-2 py-1 text-xs font-bold text-white">
        BEFORE
      </span>
      <span className="absolute right-3 top-3 rounded bg-black/75 px-2 py-1 text-xs font-bold text-white">
        AFTER
      </span>
      <input
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        aria-label="Compare before and after"
        type="range"
        min="0"
        max="100"
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
      />
      <div className="pointer-events-none absolute inset-0 rounded-card ring-action ring-inset [input:focus-visible+&]:ring-4" />
    </div>
  );
}

function PinnedComparison({ item }: { item: Comparison }) {
  const wrapper = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const section = wrapper.current;
        const wipe = section?.querySelector("[data-wipe]");
        if (!section || !wipe) return;
        gsap.fromTo(
          wipe,
          { clipPath: "inset(0 0% 0 0)" },
          {
            clipPath: "inset(0 100% 0 0)",
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 135px",
              end: "+=420",
              pin: true,
              scrub: true,
            },
          },
        );
      },
    );
    return () => media.revert();
  }, []);
  return (
    <figure
      ref={wrapper}
      className="relative mt-6 hidden aspect-[2.7] overflow-hidden rounded-card lg:block motion-reduce:hidden"
    >
      <CompareImage src={item.afterUrl} alt={`${item.title} finished`} />
      <div data-wipe className="absolute inset-0">
        <CompareImage src={item.beforeUrl} alt={`${item.title} unfinished`} />
      </div>
      <figcaption className="absolute bottom-3 left-3 rounded bg-black/80 px-3 py-1 text-xs text-white">
        Scroll to reveal the installation
      </figcaption>
    </figure>
  );
}

export function BeforeAfter({ items }: { items: Comparison[] }) {
  const [category, setCategory] = useState<string>();
  const item = items.find((entry) => entry.category === category) ?? items[0];
  if (!item) return null;
  return (
    <section
      className="site-container py-9"
      aria-labelledby="comparison-heading"
    >
      <h2 id="comparison-heading" className="text-center text-2xl font-medium">
        Before &amp; After
      </h2>
      <div
        className="my-4 flex flex-wrap justify-center gap-2"
        aria-label="Comparison categories"
      >
        {Array.from(new Set(items.map((entry) => entry.category))).map(
          (current) => (
            <button
              key={current}
              onClick={() => setCategory(current)}
              aria-pressed={item.category === current}
              className="rounded-full border border-line px-4 py-2 text-sm capitalize aria-pressed:bg-soft aria-pressed:text-action"
            >
              {current}
            </button>
          ),
        )}
      </div>
      <ComparisonSlider key={item.id} item={item} />
      <PinnedComparison key={`scroll-${item.id}`} item={item} />
    </section>
  );
}
