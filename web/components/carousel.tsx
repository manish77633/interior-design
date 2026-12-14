"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { Children, useEffect, useState, type ReactNode } from "react";

export function Carousel({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  const [viewport, api] = useEmblaCarousel({
    loop: false,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const slides = Children.toArray(children);
  const [position, setPosition] = useState(0);

  useEffect(() => {
    if (!api) return;
    const sync = () => setPosition(api.selectedScrollSnap());
    api.on("select", sync);
    api.on("reInit", sync);
    return () => {
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api]);

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div className="relative">
        <div
          ref={viewport}
          className="overflow-hidden rounded-card"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              if (event.key === "ArrowLeft") api?.scrollPrev();
              else api?.scrollNext();
            }
          }}
        >
          <div className="flex touch-pan-y">
            {slides.map((slide, index) => (
              <div
                className="min-w-0 flex-[0_0_100%]"
                key={index}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${slides.length}`}
                inert={position !== index}
              >
                {slide}
              </div>
            ))}
          </div>
        </div>
        <button
          aria-label="Previous slide"
          type="button"
          onClick={() => api?.scrollPrev()}
          disabled={position === 0}
          className="absolute left-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white text-lg shadow-sm disabled:invisible"
        >
          <ChevronLeft size={19} aria-hidden />
        </button>
        <button
          aria-label="Next slide"
          type="button"
          onClick={() => api?.scrollNext()}
          disabled={position === slides.length - 1}
          className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white text-lg shadow-sm disabled:invisible"
        >
          <ChevronRight size={19} aria-hidden />
        </button>
      </div>
      <div className="flex justify-center">
        {slides.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => api?.scrollTo(index)}
            className="grid size-11 place-items-center"
            aria-label={`Show slide ${index + 1}`}
            aria-current={position === index}
          >
            <span
              className={`h-1 w-6 rounded-full ${position === index ? "bg-accent" : "bg-muted/30"}`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
