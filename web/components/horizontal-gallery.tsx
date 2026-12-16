"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { useCarouselAutoplay } from "./use-carousel-autoplay";

export function HorizontalGallery({
  label,
  children,
  peek = false,
  compact = false,
  mobilePeek = false,
  layout,
}: {
  label: string;
  children: ReactNode;
  peek?: boolean;
  compact?: boolean;
  mobilePeek?: boolean;
  layout?: "rooms" | "promos" | "reels";
}) {
  const [viewport, api] = useEmblaCarousel({
    align: "start",
    loop: true,
    containScroll: "trimSnaps",
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [state, setState] = useState({ index: 0, count: 1 });
  const items = Children.toArray(children);
  const slideWidths = {
    rooms: "basis-[76%] sm:basis-1/2 lg:basis-1/3",
    promos: "basis-[88%] sm:basis-[55%] lg:basis-1/3",
    reels: "basis-[74%] sm:basis-[42%] lg:basis-[22.36%]",
  };
  const width = layout
    ? slideWidths[layout]
    : peek
      ? "basis-[77%] md:basis-[68%]"
      : compact
        ? `${mobilePeek ? "basis-[46%]" : "basis-full"} md:basis-1/3 lg:basis-1/4`
        : "basis-full md:basis-1/3";
  const gap =
    layout === "reels"
      ? "pl-[10px]"
      : layout === "rooms"
        ? "pl-3 lg:pl-5"
        : "pl-3 md:pl-4";
  const trackGap =
    layout === "reels"
      ? "-ml-[10px]"
      : layout === "rooms"
        ? "-ml-3 lg:-ml-5"
        : "-ml-3 md:-ml-4";
  const region = useRef<HTMLDivElement>(null);
  const arrowVisibility = mobilePeek || layout === "reels" ? "hidden md:grid" : "grid";
  useCarouselAutoplay(region, !!api && layout !== "reels", () => {
    if (!api || api.scrollSnapList().length < 2) return;
    if (api.canScrollNext()) api.scrollNext();
    else api.scrollTo(0, true);
  });

  useEffect(() => {
    if (!api) return;
    const sync = () =>
      setState({
        index: api.selectedScrollSnap(),
        count: api.scrollSnapList().length,
      });
    const frame = requestAnimationFrame(sync);
    api.on("select", sync).on("reInit", sync);
    return () => {
      cancelAnimationFrame(frame);
      api.off("select", sync).off("reInit", sync);
    };
  }, [api]);

  if (!items.length) return null;
  return (
    <div
      ref={region}
      role="region"
      aria-label={label}
      className="relative min-w-0"
    >
      <div ref={viewport} className="overflow-hidden rounded-card">
        <div className={`${trackGap} flex touch-pan-y`}>
          {items.map((item, index) => (
            <div
              key={index}
              className={`flex min-w-0 shrink-0 flex-col ${gap} ${width}`}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
      {state.count > 1 && (
        <div
          className={`mt-2 flex min-h-9 items-center justify-center gap-2 ${layout ? "lg:min-h-0" : ""}`}
        >
          <button
            type="button"
            onClick={() =>
              api?.canScrollPrev()
                ? api.scrollPrev()
                : api?.scrollTo(state.count - 1, true)
            }
            aria-label={`Previous ${label}`}
            className={`absolute left-2 size-10 -translate-y-1/2 place-items-center rounded-full border border-black/15 bg-white shadow-sm disabled:hidden ${arrowVisibility} ${layout === "rooms" ? "top-[43%]" : "top-1/2"}`}
          >
            <ArrowLeft size={17} aria-hidden />
          </button>
          {Array.from({ length: state.count }, (_, index) => (
            <button
              key={index}
              className={`gallery-pagination grid size-8 place-items-center ${layout ? "lg:hidden" : ""}`}
              aria-label={`Show ${label} position ${index + 1}`}
              aria-current={state.index === index}
              onClick={() => api?.scrollTo(index)}
            >
              <span
                className={`h-1 w-5 rounded-full ${state.index === index ? "bg-accent" : "bg-line"}`}
              />
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              api?.canScrollNext() ? api.scrollNext() : api?.scrollTo(0, true)
            }
            aria-label={`Next ${label}`}
            className={`absolute right-2 size-10 -translate-y-1/2 place-items-center rounded-full border border-black/15 bg-white shadow-sm disabled:hidden ${arrowVisibility} ${layout === "rooms" ? "top-[43%]" : "top-1/2"}`}
          >
            <ArrowRight size={17} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
