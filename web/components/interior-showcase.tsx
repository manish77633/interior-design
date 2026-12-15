"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  House,
  Layers3,
  Leaf,
  Maximize,
  Pause,
  Play,
  Ruler,
  Volume2,
  VolumeX,
  PanelsTopLeft,
  Shirt,
  LayoutGrid,
} from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const items = [
  {
    id: "all",
    name: "Complete Interiors",
    title: "Complete Interior PVC Solutions",
    text: "From ceilings to wall panels, create a seamless, modern look for your home.",
    photo: "/designs/living-room.webp",
    poster: "/designs/hero/interiors-poster.webp",
    video: "/designs/hero/interiors-loop.mp4",
    href: "/designs",
    Icon: House,
  },
  {
    id: "ceilings",
    name: "PVC Ceilings",
    title: "PVC Ceilings",
    text: "Explore layered ceilings, warm cove lighting and clean panel layouts.",
    photo: "/designs/ceilings/ceiling-2-1.webp",
    video: "/designs/ceilings/ceiling-2.mp4",
    portrait: true,
    href: "/designs?category=ceilings",
    Icon: PanelsTopLeft,
  },
  {
    id: "wall-panels",
    name: "Wall Panels",
    title: "Wall Panels",
    text: "Bring depth and texture to a feature wall with fluting and linear lighting.",
    photo: "/designs/wall-panel-3.webp",
    href: "/designs?category=wall-panels",
    Icon: Layers3,
  },
  {
    id: "wardrobes",
    name: "Wardrobes",
    title: "Fitted Wardrobes",
    text: "Plan shelves, drawers and hanging space around the way you use your room.",
    photo: "/designs/wardrobe.webp",
    poster: "/designs/reels/fitted-wardrobe.webp",
    video: "/designs/reels/fitted-wardrobe.mp4",
    portrait: true,
    href: "/designs?category=wardrobes",
    Icon: Shirt,
  },
  {
    id: "modular-kitchens",
    name: "Modular Kitchens",
    title: "Modular Kitchens",
    text: "Explore cabinet finishes, practical storage and thoughtful kitchen lighting.",
    photo: "/designs/kitchen.webp",
    poster: "/designs/reels/kitchen-lighting.webp",
    video: "/designs/reels/kitchen-lighting.mp4",
    portrait: true,
    href: "/designs?category=modular-kitchens",
    Icon: LayoutGrid,
  },
];

const benefits = [
  { label: "Modern & Clean Look", Icon: House },
  { label: "Easy Maintenance", Icon: Leaf },
  { label: "Custom Design Options", Icon: Layers3 },
  { label: "Made-to-Measure Solutions", Icon: Ruler },
];

export function InteriorShowcase() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const paused = useRef(false);
  const touch = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(Flip, ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const root = section.current;
      if (!root) return;
      gsap.from(
        root.querySelectorAll(
          ".showcase-heading, .showcase-slot, .showcase-benefits",
        ),
        {
          opacity: 0,
          y: 22,
          duration: 0.65,
          stagger: 0.055,
          ease: "power2.out",
          clearProps: "opacity,transform",
          scrollTrigger: { trigger: root, start: "top 88%", once: true },
        },
      );
    });
    return () => {
      timeline.current?.kill();
      media.revert();
    };
  }, []);

  useEffect(() => {
    if (moving) return;
    const node = video.current;
    if (!node) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      if (!visible || document.hidden || reduced.matches || paused.current)
        node.pause();
      else void node.play().catch(() => {});
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.32;
        sync();
      },
      { threshold: 0.32 },
    );
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      node.pause();
    };
  }, [active, moving]);

  function select(index: number) {
    const next = (index + items.length) % items.length;
    if (next === active || timeline.current?.isActive() || !stage.current)
      return;
    video.current?.pause();
    paused.current = false;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActive(next);
      setMuted(true);
      setPlaying(false);
      return;
    }
    const cards = stage.current.querySelectorAll(".showcase-slot");
    const before = Flip.getState(cards);
    flushSync(() => {
      setActive(next);
      setMuted(true);
      setPlaying(false);
      setMoving(true);
    });
    timeline.current = Flip.from(before, {
      duration: 1.05,
      ease: "power3.inOut",
      scale: true,
      stagger: 0.025,
      onComplete: () => setMoving(false),
    });
  }

  return (
    <section
      ref={section}
      className="interior-showcase"
      aria-labelledby="showcase-title"
      data-scroll-align
    >
      <div className="showcase-container">
        <header className="showcase-heading">
          <div>
            <p className="showcase-eyebrow">PVC Interior Ideas</p>
            <h2 id="showcase-title" className="font-display">
              Design Ideas for <em>Modern Spaces</em>
            </h2>
          </div>
          <p className="showcase-description">
            Explore versatile PVC applications for ceilings, walls, storage and
            more. Get inspired by real interior concepts.
          </p>
          <div className="showcase-navigation">
            <button
              type="button"
              aria-label="Previous design"
              onClick={() => select(active - 1)}
            >
              <ArrowLeft size={20} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next design"
              onClick={() => select(active + 1)}
            >
              <ArrowRight size={20} aria-hidden />
            </button>
            <span aria-live="polite">
              <b key={active}>{String(active + 1).padStart(2, "0")}</b> /{" "}
              {String(items.length).padStart(2, "0")}
            </span>
          </div>
        </header>
        <div
          ref={stage}
          className="showcase-stage"
          data-moving={moving}
          onKeyDown={(event) => {
            if (
              event.target instanceof HTMLVideoElement ||
              !["ArrowLeft", "ArrowRight"].includes(event.key)
            )
              return;
            event.preventDefault();
            select(active + (event.key === "ArrowRight" ? 1 : -1));
          }}
          onTouchStart={(event) => {
            touch.current = event.touches[0].clientX;
          }}
          onTouchEnd={(event) => {
            if (touch.current === null) return;
            const distance = touch.current - event.changedTouches[0].clientX;
            touch.current = null;
            if (Math.abs(distance) > 50) select(active + Math.sign(distance));
          }}
        >
          {items.map((item, index) => {
            const position = (index - active + items.length) % items.length;
            return (
              <article
                key={item.id}
                className="showcase-slot"
                data-flip-id={item.id}
                data-position={position}
                style={
                  {
                    "--position": position,
                    zIndex: position ? items.length - position + 1 : 1,
                  } as CSSProperties
                }
              >
                <div className="showcase-surface">
                  <div className="showcase-photo">
                    <Image
                      src={item.photo}
                      alt=""
                      fill
                      sizes={
                        position
                          ? "(max-width: 767px) 48vw, 260px"
                          : "(max-width: 979px) 100vw, 900px"
                      }
                      className="object-cover"
                    />
                  </div>
                  {position === 0 ? (
                    <>
                      {item.video && !moving && (
                        <>
                          <div
                            className="showcase-video-backdrop"
                            style={{
                              backgroundImage: `url(${item.poster ?? item.photo})`,
                            }}
                            aria-hidden
                          />
                          <video
                            ref={video}
                            src={item.video}
                            poster={item.poster ?? item.photo}
                            muted={muted}
                            loop
                            playsInline
                            preload="metadata"
                            className={
                              item.portrait
                                ? "showcase-video portrait"
                                : "showcase-video"
                            }
                            aria-label={`${item.name} video`}
                            onPlay={() => setPlaying(true)}
                            onPause={() => setPlaying(false)}
                          />
                        </>
                      )}
                      {item.video && (
                        <div className="showcase-video-tools">
                          <button
                            type="button"
                            aria-label={
                              playing
                                ? "Pause inspiration video"
                                : "Play inspiration video"
                            }
                            onClick={() => {
                              const node = video.current;
                              if (!node) return;
                              paused.current = !node.paused;
                              if (node.paused) void node.play().catch(() => {});
                              else node.pause();
                            }}
                          >
                            {playing ? (
                              <Pause size={15} aria-hidden />
                            ) : (
                              <Play size={15} aria-hidden />
                            )}
                            <span>Design Inspiration</span>
                          </button>
                          <button
                            type="button"
                            aria-label={muted ? "Unmute video" : "Mute video"}
                            onClick={() => setMuted(!muted)}
                          >
                            {muted ? (
                              <VolumeX size={16} aria-hidden />
                            ) : (
                              <Volume2 size={16} aria-hidden />
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label="Fullscreen video"
                            onClick={() => {
                              const node = video.current;
                              if (node?.requestFullscreen)
                                void node.requestFullscreen().catch(() => {});
                              else
                                (
                                  node as
                                    | (HTMLVideoElement & {
                                        webkitEnterFullscreen?: () => void;
                                      })
                                    | null
                                )?.webkitEnterFullscreen?.();
                            }}
                          >
                            <Maximize size={16} aria-hidden />
                          </button>
                        </div>
                      )}
                      <div className="showcase-feature-copy">
                        <h3 className="font-display">{item.title}</h3>
                        <p>{item.text}</p>
                        <Link href={item.href}>
                          Explore Designs <ArrowRight size={17} aria-hidden />
                        </Link>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="showcase-card-button"
                      aria-label={`Show ${item.name}`}
                      onClick={() => select(index)}
                    >
                      <span className="showcase-card-label">
                        <item.Icon size={23} aria-hidden />
                        <span>{item.name}</span>
                        <span className="showcase-card-arrow">
                          <ArrowRight size={15} aria-hidden />
                        </span>
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <div className="showcase-benefits">
          {benefits.map(({ label, Icon }) => (
            <div key={label}>
              <Icon size={24} aria-hidden />
              {label}
            </div>
          ))}
          <Link href="/quote?intent=visit">
            <CalendarDays size={20} aria-hidden />
            Request a Site Visit <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
