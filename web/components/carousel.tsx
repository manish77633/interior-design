"use client";

import { ChevronLeft, ChevronRight, Maximize, X } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { useCarouselAutoplay } from "./use-carousel-autoplay";

export function Carousel({
  children,
  label,
  thumbnails,
}: {
  children: ReactNode;
  label: string;
  thumbnails?: ReactNode[];
}) {
  const [viewport, api] = useEmblaCarousel({
    loop: true,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const slides = Children.toArray(children);
  const [position, setPosition] = useState(0);

  const zoom = useRef<HTMLDialogElement>(null);
  const region = useRef<HTMLDivElement>(null);
  useCarouselAutoplay(region, !!api, () => {
    if (!api || api.scrollSnapList().length < 2 || zoom.current?.open) return;
    if (api.canScrollNext()) api.scrollNext();
    else api.scrollTo(0, true);
  });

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
    <div
      ref={region}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={thumbnails ? "product-gallery" : undefined}
    >
      <div className="relative">
        <div
          ref={viewport}
          className={
            thumbnails
              ? "product-gallery-stage"
              : "overflow-hidden rounded-card"
          }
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
        {thumbnails && (
          <button
            type="button"
            className="product-gallery-zoom"
            aria-label="Enlarge photo"
            onClick={() => zoom.current?.showModal()}
          >
            <Maximize size={18} aria-hidden />
          </button>
        )}
        {thumbnails && slides.length > 1 && (
          <span className="product-gallery-count">
            {position + 1} / {slides.length}
          </span>
        )}
        <button
          aria-label="Previous slide"
          type="button"
          onClick={() => api?.scrollPrev()}
          disabled={slides.length < 2}
          className={
            thumbnails
              ? "product-gallery-prev"
              : "absolute left-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white text-lg shadow-sm disabled:invisible"
          }
        >
          <ChevronLeft size={19} aria-hidden />
        </button>
        <button
          aria-label="Next slide"
          type="button"
          onClick={() => api?.scrollNext()}
          disabled={slides.length < 2}
          className={
            thumbnails
              ? "product-gallery-next"
              : "absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white text-lg shadow-sm disabled:invisible"
          }
        >
          <ChevronRight size={19} aria-hidden />
        </button>
      </div>
      <div
        className={
          thumbnails ? "product-gallery-thumbs" : "flex justify-center"
        }
      >
        {slides.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => api?.scrollTo(index)}
            className={
              thumbnails
                ? "product-gallery-thumb"
                : "grid size-11 place-items-center"
            }
            aria-label={`Show slide ${index + 1}`}
            aria-current={position === index}
          >
            {thumbnails?.[index] ?? (
              <span
                className={`h-1 w-6 rounded-full ${position === index ? "bg-accent" : "bg-muted/30"}`}
              />
            )}
          </button>
        ))}
      </div>
      {thumbnails && (
        <dialog
          ref={zoom}
          className="product-gallery-dialog"
          aria-label="Enlarged project photo"
        >
          <div>{slides[position]}</div>
          <button
            type="button"
            className="product-gallery-zoom"
            aria-label="Close enlarged photo"
            onClick={() => zoom.current?.close()}
          >
            <X size={20} aria-hidden />
          </button>
        </dialog>
      )}
    </div>
  );
}
