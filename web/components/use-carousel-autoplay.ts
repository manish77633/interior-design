"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";

const autoplayInterval = 2500;

export function useCarouselAutoplay(
  region: RefObject<HTMLElement | null>,
  enabled: boolean,
  advance: () => void,
) {
  const next = useEffectEvent(advance);

  useEffect(() => {
    const element = region.current;
    if (!enabled || !element) return;

    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let pointerHeld = false;
    let timer: number | undefined;

    function schedule() {
      window.clearTimeout(timer);
      if (
        !visible ||
        document.hidden ||
        preference.matches ||
        pointerHeld ||
        element!.contains(document.activeElement)
      )
        return;

      timer = window.setTimeout(() => {
        next();
        schedule();
      }, autoplayInterval);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.15;
        schedule();
      },
      { threshold: 0.15 },
    );

    function hold() {
      pointerHeld = true;
      schedule();
    }

    function release() {
      if (!pointerHeld) return;
      pointerHeld = false;
      schedule();
    }

    observer.observe(element);
    preference.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    element.addEventListener("focusin", schedule);
    function focusLeft() {
      queueMicrotask(scheduleAfterFocus);
    }
    let active = true;
    function scheduleAfterFocus() {
      if (active) schedule();
    }
    element.addEventListener("focusout", focusLeft);
    element.addEventListener("wheel", schedule, {
      passive: true,
      capture: true,
    });
    element.addEventListener("pointerdown", hold);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    return () => {
      active = false;
      window.clearTimeout(timer);
      observer.disconnect();
      preference.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
      element.removeEventListener("focusin", schedule);
      element.removeEventListener("focusout", focusLeft);
      element.removeEventListener("wheel", schedule, true);
      element.removeEventListener("pointerdown", hold);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
    };
  }, [enabled, region]);
}
