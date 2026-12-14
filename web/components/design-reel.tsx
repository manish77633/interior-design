"use client";

import { ArrowRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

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
  const pausedByVisitor = useRef(false);
  const manualPlayback = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.6) {
          element.pause();
        } else if (
          !pausedByVisitor.current &&
          (!preference.matches || manualPlayback.current)
        ) {
          void element.play().catch(() => {});
        }
      },
      { threshold: 0.6 },
    );
    const handlePreference = () => {
      if (preference.matches && !manualPlayback.current) element.pause();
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
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 size-full object-cover"
      />
      <button
        type="button"
        aria-label={`${playing ? "Pause" : "Play"} ${title}`}
        className="absolute left-3 top-3 grid size-11 place-items-center rounded-full bg-black/75 text-white ring-1 ring-white/35 transition-colors hover:bg-black"
        onClick={() => {
          const element = video.current;
          if (!element) return;
          pausedByVisitor.current = !element.paused;
          if (element.paused) {
            manualPlayback.current = true;
            void element.play().catch(() => {});
          } else {
            element.pause();
          }
        }}
      >
        {playing ? (
          <Pause size={17} aria-hidden />
        ) : (
          <Play size={17} aria-hidden />
        )}
      </button>
      <Link
        href={`/designs?category=${category}`}
        className="absolute inset-x-0 bottom-0 flex min-h-12 items-center justify-between gap-2 bg-linear-to-t from-black/95 to-black/40 px-3 pb-3 pt-4 text-sm focus-visible:outline-offset-[-4px]"
      >
        <span className="truncate">{title}</span>
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-foreground">
          <ArrowRight size={15} aria-hidden />
        </span>
      </Link>
    </article>
  );
}
