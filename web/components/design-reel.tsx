"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

export function DesignReel({
  src,
  poster,
  title,
  category,
}: {
  src: string;
  poster: string;
  title: string;
  category: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.6) {
          element.pause();
        } else if (!preference.matches) {
          void element.play().catch(() => {});
        }
      },
      { threshold: 0.6 },
    );
    const handlePreference = () => {
      if (preference.matches) element.pause();
    };
    observer.observe(element);
    preference.addEventListener("change", handlePreference);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", handlePreference);
    };
  }, []);

  return (
    <article className="relative isolate aspect-[9/16] max-h-[540px] overflow-hidden rounded-sm bg-navy text-white">
      <video
        ref={video}
        src={src}
        poster={poster}
        preload="none"
        muted
        loop
        playsInline
        aria-label={`${title} video preview`}
        className="absolute inset-0 size-full object-cover"
      />
      <Link
        href={`/designs?category=${category}`}
        className="absolute inset-x-0 bottom-0 flex min-h-12 items-center justify-between gap-2 bg-linear-to-t from-black/95 to-black/40 px-3 pb-3 pt-4 text-sm focus-visible:outline-offset-[-4px]"
      >
        <span className="truncate">{title}</span>
      </Link>
    </article>
  );
}
