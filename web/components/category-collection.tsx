"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { InteriorImage } from "@/lib/content";

type Category = { id: string; name: string; image: InteriorImage };

export function CategoryCollection({ categories }: { categories: Category[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;
    if (!section || !grid || categories.length < 2) return;
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();
    media.add(
      {
        desktop: "(min-width: 1024px)",
        mobile: "(max-width: 1023px)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      ({ conditions }) => {
        if (conditions?.reduce) return;
        const desktop = !!conditions?.desktop;
        const cards = Array.from(
          grid.querySelectorAll<HTMLLIElement>("[data-category-card]"),
        );
        const labels = cards.map((card) =>
          card.querySelector(".category-label-text"),
        );
        const depth = cards.map((_, index) => index / (cards.length - 1));
        const direction = (index: number) => (index % 2 === 0 ? -1 : 1);
        const header = document.querySelector<HTMLElement>(".site-header");
        let headerBottom = 0;
        let centerX = 0;
        let centerY = 0;
        let stackWidth = 0;
        let positions: { x: number; y: number; width: number }[] = [];

        function measure() {
          headerBottom =
            (header?.offsetHeight ?? 0) +
            (header ? parseFloat(getComputedStyle(header).top) || 0 : 0);
          section!.style.setProperty("--category-navbar", `${headerBottom}px`);
          centerX = grid!.clientWidth / 2;
          centerY = desktop
            ? grid!.clientHeight / 2
            : Math.min(190, window.innerHeight * 0.25);
          stackWidth = desktop
            ? gsap.utils.clamp(
                320,
                360,
                (window.innerHeight - headerBottom) * 0.55,
              )
            : Math.min(
                260,
                grid!.clientWidth * 0.71,
                window.innerHeight * 0.39,
              );
          positions = cards.map((card) => ({
            x: centerX - card.offsetLeft - card.offsetWidth / 2,
            y: centerY - stackWidth / 2 - card.offsetTop,
            width: card.offsetWidth,
          }));
        }

        function cardPose(open: boolean, lift = 0) {
          return {
            // Keep measured offsets in pixels when GSAP reparses transforms.
            xPercent: 0,
            x: (index: number) =>
              positions[index].x +
              (index === 0
                ? 0
                : direction(index) *
                  (open
                    ? (desktop ? 48 : 20) + depth[index] * (desktop ? 106 : 40)
                    : depth[index] * (desktop ? 15 : 8))),
            y: (index: number) =>
              positions[index].y +
              depth[index] *
                (open ? (desktop ? 32 : 15) : desktop ? 28 + lift : 14 + lift),
            scale: (index: number) =>
              (stackWidth / positions[index].width) *
              (1 - depth[index] * (open ? 0.14 : 0.095)),
            rotation: (index: number) =>
              index === 0
                ? 0
                : direction(index) *
                  depth[index] *
                  (open ? (desktop ? 8 : 4) : desktop ? 4.5 : 2.5),
          };
        }

        measure();
        const stacked = cardPose(false);
        const opened = cardPose(true);
        const held = cardPose(false, desktop ? 5 : 2);
        gsap.set(cards, {
          transformOrigin: "50% 0%",
          zIndex: (index) => cards.length - index,
        });
        section.dataset.categoryMotion = "stack";
        const timeline = gsap.timeline({ paused: true });
        const clock = { progress: 0 };
        timeline
          .to(clock, { progress: 1, duration: 1, ease: "none" }, 0)
          .set(cards, stacked, 0)
          .set(labels, { yPercent: 110 }, 0)
          .to(cards, { ...held, duration: 0.1, ease: "sine.inOut" }, 0)
          .fromTo(
            cards,
            held,
            {
              ...opened,
              duration: 0.2,
              ease: "power2.inOut",
              immediateRender: false,
            },
            0.1,
          )
          .fromTo(
            cards,
            opened,
            {
              x: 0,
              xPercent: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              duration: 0.43,
              stagger: { amount: 0.07, from: "start" },
              ease: "power2.inOut",
              immediateRender: false,
            },
            0.3,
          )
          .to(
            labels,
            {
              yPercent: 0,
              duration: 0.08,
              stagger: { amount: 0.04 },
              ease: "power2.out",
            },
            0.8,
          );

        const states = { ready: false, moving: false };
        const update = () => {
          const progress = timeline.time();
          const ready = progress >= 0.92;
          const moving = progress > 0.1 && progress < 0.92;
          if (states.ready !== ready || states.moving !== moving) {
            states.ready = ready;
            states.moving = moving;
            section.dataset.categoryMotion = ready
              ? "settled"
              : moving
                ? "moving"
                : "stack";
          }
        };
        timeline.eventCallback("onUpdate", update);

        const trigger = ScrollTrigger.create({
          id: "forma-category-collection",
          trigger: section,
          animation: timeline,
          start: () => {
            if (desktop) return "top top";
            const viewportCenter =
              headerBottom + (window.innerHeight - headerBottom) / 2;
            return `top ${viewportCenter - grid.offsetTop - centerY}px`;
          },
          end: () =>
            `+=${Math.round(window.innerHeight * (desktop ? 2 : 0.25))}`,
          pin: desktop,
          pinSpacing: desktop,
          scrub: desktop ? 1.2 : 0.55,
          anticipatePin: desktop ? 1 : 0,
          invalidateOnRefresh: true,
          refreshPriority: 2,
          onRefreshInit: measure,
        });
        timeline.progress(trigger.progress);
        update();

        const revealForKeyboard = (event: FocusEvent) => {
          if (
            event.target instanceof HTMLElement &&
            event.target.matches("a:focus-visible") &&
            !states.ready
          ) {
            window.scrollTo({
              top: trigger.start + (trigger.end - trigger.start) * 0.96,
              behavior: "instant",
            });
            ScrollTrigger.update();
            trigger.getTween()?.progress(1);
          }
        };
        section.addEventListener("focusin", revealForKeyboard);
        const observer = new ResizeObserver(() => ScrollTrigger.refresh(true));
        if (header) observer.observe(header);
        let active = true;
        void document.fonts.ready.then(() => {
          if (active) ScrollTrigger.refresh(true);
        });

        return () => {
          active = false;
          observer.disconnect();
          section.removeEventListener("focusin", revealForKeyboard);
          delete section.dataset.categoryMotion;
          section.style.removeProperty("--category-navbar");
        };
      },
    );
    return () => media.revert();
  }, [categories]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="categories-heading"
      className="category-collection"
    >
      <div className="category-heading">
        <p>The Forma Collection</p>
        <h2 id="categories-heading" className="font-display">
          Everything for Your Home
        </h2>
      </div>
      <ul ref={gridRef} className="category-grid">
        {categories.map((category) => (
          <li key={category.id} data-category-card>
            <Link
              href={`/designs?category=${category.id}`}
              className="category-card"
            >
              <div className="category-photo">
                <Image
                  src={category.image.src}
                  alt=""
                  fill
                  sizes="(max-width: 639px) 46vw, 350px"
                  unoptimized={!category.image.src.startsWith("/designs/")}
                />
              </div>
              <div className="category-label">
                <span className="category-label-text">{category.name}</span>
                <ArrowRight size={15} aria-hidden className="category-arrow" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
