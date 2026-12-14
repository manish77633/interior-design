"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Pause, Play } from "lucide-react";
import type { InteriorImage } from "@/lib/content";

export function StoryPhotos({ images }: { images: InteriorImage[] }) {
  const frame = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [autoplay, setAutoplay] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const rotating = autoplay ?? !reducedMotion;

  useEffect(() => {
    const element = frame.current;
    if (!element || images.length < 2) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReducedMotion(preference.matches);
    const initial = requestAnimationFrame(syncPreference);
    preference.addEventListener("change", syncPreference);
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => {
      cancelAnimationFrame(initial);
      preference.removeEventListener("change", syncPreference);
      observer.disconnect();
    };
  }, [images.length]);

  useEffect(() => {
    if (!rotating || !inView || hovered || focused || images.length < 2) return;
    const timer = window.setInterval(
      () => setCurrent((index) => (index + 1) % images.length),
      3000,
    );
    return () => window.clearInterval(timer);
  }, [focused, hovered, images.length, inView, rotating]);

  return (
    <div
      ref={frame}
      className="relative mx-auto aspect-square w-[58%] max-w-[420px] overflow-hidden rounded-card bg-soft ring-4 ring-white md:w-full md:ring-0"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
      aria-label={images.length > 1 ? "Dining design photos" : undefined}
    >
      {images.map((image, index) => (
        <Image
          key={image.src}
          src={image.src}
          alt={index === current ? image.alt : ""}
          aria-hidden={index !== current}
          fill
          sizes="(max-width: 767px) 58vw, 420px"
          className={`object-cover transition-opacity duration-500 ${index === current ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      {images.length > 1 && (
        <div className="absolute bottom-2 right-2 flex gap-1.5">
          <button
            type="button"
            onClick={() => setAutoplay(!rotating)}
            aria-label={rotating ? "Pause dining photos" : "Play dining photos"}
            className="grid size-11 place-items-center rounded-full bg-white/95 text-foreground shadow-sm"
          >
            {rotating ? (
              <Pause size={16} aria-hidden />
            ) : (
              <Play size={16} aria-hidden />
            )}
          </button>
          <button
            type="button"
            onClick={() => setCurrent((index) => (index + 1) % images.length)}
            aria-label="Next dining photo"
            className="grid size-11 place-items-center rounded-full bg-white/95 text-foreground shadow-sm"
          >
            <ArrowRight size={16} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
