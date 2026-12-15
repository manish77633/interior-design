"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import type { InteriorImage } from "@/lib/content";
import { useCarouselAutoplay } from "./use-carousel-autoplay";

export function StoryPhotos({ images }: { images: InteriorImage[] }) {
  const frame = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  useCarouselAutoplay(frame, images.length > 1, () => {
    setCurrent((index) => (index + 1) % images.length);
  });

  return (
    <div
      ref={frame}
      className="relative mx-auto aspect-square w-[58%] max-w-[420px] overflow-hidden rounded-card bg-soft ring-4 ring-white md:w-full md:ring-0"
    >
      {images.map((image, index) => (
        <Image
          key={image.src}
          src={image.src}
          alt={index === current ? image.alt : ""}
          aria-hidden={index !== current}
          fill
          sizes="(max-width: 767px) 58vw, 420px"
          className={`object-cover transition-opacity duration-300 ${index === current ? "opacity-100" : "opacity-0"}`}
        />
      ))}
    </div>
  );
}
