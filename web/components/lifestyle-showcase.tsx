"use client";

import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { photos } from "@/lib/home-content";
import { buttonClass } from "./ui";
import styles from "./lifestyle-showcase.module.css";

const scenes = [
  { label: "Living room", image: photos.living },
  { label: "Bedroom", image: photos.bed },
  { label: "Dining room", image: photos.table },
  { label: "Feature wall", image: photos.wall },
];

export function LifestyleShowcase() {
  const [index, setIndex] = useState(0);
  const banner = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    const element = banner.current;
    if (!element) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const select = gsap.utils.selector(element);
      const entrance = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: { trigger: element, start: "top 91%", once: true },
      });
      entrance
        .from(element, { clipPath: "inset(4% 0 round 40px)", duration: .95, clearProps: "clipPath" })
        .fromTo(element, { "--room-scale": 1.045 }, { "--room-scale": 1, duration: 1.25 }, 0)
        .from(select("[data-glass-back]"), { x: -16, opacity: 0, duration: .8, clearProps: "transform,opacity" }, .08)
        .from(select("[data-glass-front]"), { x: -10, opacity: 0, duration: .9, clearProps: "transform,opacity" }, .17)
        .fromTo(select("[data-glass-edge]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .95, stagger: .14 }, .24)
        .from(select("[data-showcase-copy]"), { y: 13, opacity: 0, duration: .62, stagger: .085 }, .28)
        .from(select("[data-showcase-controls]"), { opacity: 0, duration: .45 }, .83);

      gsap.fromTo(element, { "--room-depth": "-9px", "--glass-depth": "-4px" }, {
        "--room-depth": "9px", "--glass-depth": "4px", ease: "none",
        scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: .8 },
      });
    }, element);

    return () => media.revert();
  }, []);

  function advance(step: number) {
    setIndex((current) => (current + step + scenes.length) % scenes.length);
  }

  return (
    <div className={styles.surround}>
      <div ref={banner} className={styles.banner} aria-roledescription="carousel" aria-label="Interior collection" role="group">
        {scenes.map(({ label, image }, position) => (
          <div className={styles.scene} data-active={position === index} key={label} aria-hidden={position !== index}>
            <Image src={image.src} alt={image.alt} fill sizes="(max-width: 767px) 100vw, 92vw" />
          </div>
        ))}

        <svg className={styles.definitions} width="0" height="0" aria-hidden="true" focusable="false">
          <defs>
            <clipPath id={`${id}-chair`}>
              <path d="M183 518Q188 501 235 494Q263 487 278 498L287 492Q310 499 326 523Q395 528 433 541Q447 546 447 580Q473 583 483 601L484 638L477 686Q468 712 449 716L430 719L426 749L405 749L395 727L224 731L211 752L202 750L204 723Q184 662 181 592Q178 544 183 518Z" />
            </clipPath>
          </defs>
        </svg>

        <div className={styles.lighting} aria-hidden="true" />
        <div className={styles.glassBack} aria-hidden="true" data-glass-back />
        <div className={styles.glass} aria-hidden="true" data-glass-front />
        <div className={styles.mobileGlass} aria-hidden="true" />
        <svg className={styles.edges} viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${id}-copper`} x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#e9a766" stopOpacity=".65" />
              <stop offset=".36" stopColor="#ffd0a0" />
              <stop offset="1" stopColor="#bb7542" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g fill="none" stroke={`url(#${id}-copper)`} strokeWidth="1.35" strokeDasharray="1">
            <path data-glass-edge pathLength="1" d="M220 0C350 65 433 168 432 260" />
            <path data-glass-edge pathLength="1" d="M140 400C222 366 309 349 424 347" />
          </g>
        </svg>

        <svg className={styles.chair} data-active={index === 0} viewBox="0 0 1536 864" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <image href={photos.living.src} width="1536" height="864" clipPath={`url(#${id}-chair)`} />
        </svg>

        <div className={styles.copy}>
          <p className={styles.eyebrow} data-showcase-copy>Interior Collection</p>
          <h2 id="lifestyle-heading" className="font-display">
            <span data-showcase-copy>Designed for</span>{" "}
            <em data-showcase-copy>Everyday Living</em>
          </h2>
          <p className={styles.description} data-showcase-copy>Find finishes and features that suit the way you use your home.</p>
          <div className={styles.actions} data-showcase-copy>
            <Link href="/designs" className={`${buttonClass("outline")} ${styles.explore}`}>
              Explore designs <ArrowRight size={16} aria-hidden />
            </Link>
            <Link href="#project-walkthroughs" className={styles.watch}>
              <span><Play size={15} fill="currentColor" aria-hidden /></span>
              Watch our work
            </Link>
          </div>
        </div>

        <div className={styles.navigation} data-showcase-controls>
          <button type="button" onClick={() => advance(-1)} aria-label="Previous interior"><ArrowLeft size={21} aria-hidden /></button>
          <button type="button" onClick={() => advance(1)} aria-label="Next interior"><ArrowRight size={21} aria-hidden /></button>
        </div>
        <div className={styles.progress} data-showcase-controls>
          <span role="status" aria-atomic="true">
            {String(index + 1).padStart(2, "0")} / {String(scenes.length).padStart(2, "0")}
            <span className="sr-only"> {scenes[index].label}</span>
          </span>
          {scenes.map(({ label }, position) => (
            <button
              key={label}
              type="button"
              onClick={() => setIndex(position)}
              aria-label={`Show ${label.toLowerCase()}`}
              aria-current={index === position ? "true" : undefined}
            ><span /></button>
          ))}
        </div>
      </div>
    </div>
  );
}
