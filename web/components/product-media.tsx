"use client";

import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";

type Media = { src: string; alt: string; poster?: string };

export function ProductMedia({
  photos,
  video,
  title,
}: {
  photos: Media[];
  video?: string;
  title: string;
}) {
  const media = video
    ? [
        { src: video, alt: `${title} walkthrough`, poster: photos[0].src },
        ...photos,
      ]
    : photos;
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const swipe = useRef<number | null>(null);
  const item = media[index];

  function moveTo(next: number) {
    setIndex((next + media.length) % media.length);
    setZoomed(false);
  }

  useEffect(() => {
    const node = videoRef.current;
    if (!node) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function sync() {
      if (!node) return;
      if (!visible || document.hidden || motion.matches) node.pause();
      else void node.play().catch(() => {});
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.2;
        sync();
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      node.pause();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, [index, expanded]);

  function magnify(event: PointerEvent<HTMLImageElement>) {
    if (event.pointerType !== "mouse" || !event.currentTarget.naturalWidth)
      return;
    const image = event.currentTarget;
    const bounds = image.getBoundingClientRect();
    const scale = Math.min(
      bounds.width / image.naturalWidth,
      bounds.height / image.naturalHeight,
    );
    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const left = (bounds.width - w) / 2;
    const top = (bounds.height - h) / 2;
    const lens = image.nextElementSibling as HTMLElement | null;
    if (!lens) return;
    const px = x - left;
    const py = y - top;
    lens.hidden = !(px >= 0 && py >= 0 && px <= w && py <= h);
    const zoom = Math.max(2.25, 160 / w, 160 / h);
    lens.style.transform = `translate(${x - 80}px, ${y - 80}px)`;
    lens.style.backgroundSize = `${w * zoom}px ${h * zoom}px`;
    lens.style.backgroundPosition = `${-Math.min(w * zoom - 160, Math.max(0, px * zoom - 80))}px ${-Math.min(h * zoom - 160, Math.max(0, py * zoom - 80))}px`;
  }

  function rail() {
    return (
      <div className="catalog-media-rail">
        {media.map((entry, i) => (
          <button
            type="button"
            key={entry.src}
            aria-label={
              entry.poster
                ? "Show walkthrough video"
                : `Show photo ${video ? i : i + 1}`
            }
            aria-current={i === index}
            onClick={(event) => {
              moveTo(i);
              event.currentTarget.scrollIntoView({
                block: "nearest",
                inline: "nearest",
              });
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={entry.poster || entry.src} alt="" loading="lazy" />
            {entry.poster && <Play size={18} aria-hidden />}
          </button>
        ))}
      </div>
    );
  }

  function stage(full = false) {
    return (
      <div
        className={`catalog-media-stage ${full && zoomed ? "catalog-media-zoomed" : ""}`}
        tabIndex={0}
        role="group"
        aria-label="Product media"
        onKeyDown={(event) => {
          if (event.target instanceof HTMLVideoElement) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            moveTo(index + (event.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onTouchStart={(event) => {
          swipe.current = zoomed ? null : event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (swipe.current === null) return;
          const distance = swipe.current - event.changedTouches[0].clientX;
          if (Math.abs(distance) > 45) moveTo(index + Math.sign(distance));
          swipe.current = null;
        }}
      >
        <div
          aria-hidden
          className="catalog-media-blur"
          style={{ backgroundImage: `url("${item.poster || item.src}")` }}
        />
        {item.poster ? (
          <video
            key={item.src}
            ref={videoRef}
            src={item.src}
            poster={item.poster}
            muted
            loop
            playsInline
            controls
            preload="metadata"
            aria-label={item.alt}
          />
        ) : (
          <div className="catalog-media-picture" key={item.src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.src}
              alt={item.alt}
              onPointerMove={full ? undefined : magnify}
              onPointerLeave={(event) => {
                if (event.currentTarget.nextElementSibling)
                  (
                    event.currentTarget.nextElementSibling as HTMLElement
                  ).hidden = true;
              }}
              onClick={full ? () => setZoomed(!zoomed) : undefined}
            />
            {!full && (
              <span
                className="catalog-media-lens"
                hidden
                style={{ backgroundImage: `url("${item.src}")` }}
              />
            )}
          </div>
        )}
        {media.length > 1 && (
          <>
            <button
              type="button"
              className="catalog-media-prev"
              aria-label="Previous media"
              onClick={() => moveTo(index - 1)}
            >
              <ChevronLeft aria-hidden />
            </button>
            <button
              type="button"
              className="catalog-media-next"
              aria-label="Next media"
              onClick={() => moveTo(index + 1)}
            >
              <ChevronRight aria-hidden />
            </button>
            <span className="catalog-media-counter">
              {index + 1} / {media.length}
            </span>
          </>
        )}
        {!full && (
          <button
            type="button"
            className="catalog-media-expand"
            ref={expandButton}
            aria-label="Expand media"
            onClick={() => {
              dialog.current?.showModal();
              setExpanded(true);
            }}
          >
            <Maximize size={18} aria-hidden />
          </button>
        )}
        {full && !item.poster && (
          <button
            type="button"
            className="catalog-media-expand"
            aria-label={zoomed ? "Reset zoom" : "Zoom image"}
            onClick={() => setZoomed(!zoomed)}
          >
            <RotateCcw size={18} aria-hidden />
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="catalog-media-layout">
        {rail()}
        {expanded ? <div className="catalog-media-stage" /> : stage()}
      </div>
      <dialog
        ref={dialog}
        aria-label={`${title} media viewer`}
        className="catalog-media-dialog"
        onClose={() => {
          setExpanded(false);
          setZoomed(false);
          requestAnimationFrame(() =>
            expandButton.current?.focus({ preventScroll: true }),
          );
        }}
      >
        {expanded && (
          <>
            <header>
              <h2>{title}</h2>
              <button
                type="button"
                aria-label="Close viewer"
                onClick={() => dialog.current?.close()}
              >
                <X aria-hidden />
              </button>
            </header>
            {stage(true)}
            {rail()}
          </>
        )}
      </dialog>
    </>
  );
}
