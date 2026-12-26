"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const nativeScroll =
  "dialog, .forma-nav-panel, [data-lenis-prevent], textarea, select";

export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (pathname === "/contact" || pathname.startsWith("/admin")) return;

    const media = gsap.matchMedia();
    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        duration: 1.25,
        smoothWheel: true,
        wheelMultiplier: 0.85,
        anchors: true,
        stopInertiaOnNavigate: true,
        prevent: (node) => !!node.closest(nativeScroll),
      });
      const update = lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);

      let timer: number | undefined;
      let aligning = false;

      function cancel() {
        window.clearTimeout(timer);
        if (!aligning) return;
        aligning = false;
        lenis.scrollTo(window.scrollY, { immediate: true });
      }

      function settle() {
        if (
          document.querySelector("dialog[open]") ||
          document.activeElement?.matches(
            "input, textarea, select, [contenteditable]",
          )
        )
          return;
        if (
          ScrollTrigger.getAll().some(
            (trigger) => trigger.pin && trigger.isActive,
          )
        )
          return;
        if (lenis.isScrolling) {
          timer = window.setTimeout(settle, 120);
          return;
        }
        const scroll = window.scrollY;
        const end = document.documentElement.scrollHeight - window.innerHeight;
        const top =
          document.querySelector(".site-header")?.getBoundingClientRect()
            .bottom ?? 0;
        const boundaries = [
          0,
          end,
          ...Array.from(
            document.querySelectorAll("[data-scroll-align]"),
            (node) => node.getBoundingClientRect().top + scroll - top - 12,
          ),
        ];
        const nearest = boundaries.reduce(
          (best, candidate) =>
            Math.abs(candidate - scroll) < Math.abs(best - scroll)
              ? candidate
              : best,
          0,
        );
        const distance = Math.abs(nearest - scroll);
        if (distance < 5 || distance > 72) return;
        const categoryTrigger = ScrollTrigger.getById(
          "forma-category-collection",
        );
        if (
          categoryTrigger?.pin &&
          Math.min(nearest, scroll) <= categoryTrigger.end &&
          Math.max(nearest, scroll) >= categoryTrigger.start
        )
          return;
        aligning = true;
        lenis.scrollTo(nearest, {
          duration: 0.36,
          onComplete: () => {
            aligning = false;
          },
        });
      }

      function onWheel(event: WheelEvent) {
        cancel();
        if (
          pathname !== "/" ||
          event.ctrlKey ||
          Math.abs(event.deltaY) > 120 ||
          Math.abs(event.deltaX) > Math.abs(event.deltaY)
        )
          return;
        if (
          event.target instanceof Element &&
          event.target.closest(`${nativeScroll}, .room-track`)
        )
          return;
        timer = window.setTimeout(settle, 320);
      }

      window.addEventListener("wheel", onWheel, {
        passive: true,
        capture: true,
      });
      window.addEventListener("pointerdown", cancel, {
        passive: true,
        capture: true,
      });
      window.addEventListener("keydown", cancel, true);
      window.addEventListener("hashchange", cancel);
      window.addEventListener("popstate", cancel);

      return () => {
        window.clearTimeout(timer);
        window.removeEventListener("wheel", onWheel, true);
        window.removeEventListener("pointerdown", cancel, true);
        window.removeEventListener("keydown", cancel, true);
        window.removeEventListener("hashchange", cancel);
        window.removeEventListener("popstate", cancel);
        gsap.ticker.remove(tick);
        update();
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, [pathname]);

  return null;
}
