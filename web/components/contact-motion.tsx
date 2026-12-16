"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function ContactMotion() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = marker.current?.closest<HTMLElement>("[data-contact-page]");
    if (!page) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const find = gsap.utils.selector(page);
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(find("[data-contact-hero-image]"), {
          clipPath: "inset(0 0 11% 24% round 36%)",
          duration: 1.25,
          clearProps: "clipPath",
        })
        .from(find("[data-contact-intro]"), { y: 22, opacity: 0, duration: .65, stagger: .095 }, .12)
        .from(find("[data-contact-benefit]"), { y: 8, opacity: 0, duration: .4, stagger: .08 }, .82);

      for (const group of find("[data-contact-stagger]")) {
        gsap.from(group.children, {
          y: 14, opacity: 0, duration: .62, stagger: .09, ease: "power3.out",
          scrollTrigger: { trigger: group, start: "top 91%", once: true },
        });
      }

      for (const image of find("[data-contact-image]")) {
        gsap.from(image, {
          clipPath: "inset(6% 0 9% 0 round 20px)",
          duration: .9,
          ease: "power3.out",
          clearProps: "clipPath",
          scrollTrigger: { trigger: image, start: "top 89%", once: true },
        });
      }

      const timeline = find("[data-contact-timeline]")[0];
      const process = gsap.timeline({
        scrollTrigger: { trigger: timeline, start: "top 86%", end: "bottom 46%", scrub: .75 },
      });
      process.fromTo(timeline, { "--contact-progress": 0 }, { "--contact-progress": 1, ease: "none" }, 0)
        .fromTo(find("[data-contact-step]"), { scale: .9 }, { scale: 1, stagger: .2, ease: "power2.out" }, 0);

      const swatches = find("[data-contact-swatches]")[0];
      gsap.from(swatches, {
        y: 28, rotation: -16, opacity: 0, duration: .75, ease: "power3.out",
        scrollTrigger: { trigger: swatches.parentElement, start: "top 86%", once: true },
      });
    }, page);

    return () => media.revert();
  }, []);

  return <span hidden ref={marker} />;
}
