"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { photos } from "@/lib/home-content";
import styles from "./bedroom-showcase.module.css";

const designs = [
  {
    name: "Beds",
    category: "beds",
    photo: photos.bed,
    description:
      "Explore storage beds and headboard finishes that fit the way you use your bedroom.",
  },
  {
    name: "Wardrobes",
    category: "wardrobes",
    photo: photos.wardrobe,
    description:
      "Plan fitted storage around your room, with space for hanging, drawers and shelves.",
  },
];

export function BedroomShowcase() {
  const [active, setActive] = useState(0);
  const design = designs[active];

  return (
    <section className={styles.section} aria-labelledby="bedroom-heading">
      <div className={`site-container ${styles.layout}`}>
        <div className={styles.copy} data-reveal>
          <h2 id="bedroom-heading" className="font-display">
            Where Every Day <em>Begins</em>
          </h2>
          <div
            className={styles.options}
            role="group"
            aria-label="Bedroom designs"
          >
            {designs.map(({ name }, index) => (
              <button
                key={name}
                type="button"
                aria-pressed={active === index}
                onClick={() => setActive(index)}
              >
                {name}
              </button>
            ))}
          </div>
          <p className={styles.description} aria-live="polite">
            {design.description}
          </p>
          <Link
            className={styles.link}
            href={`/designs?category=${design.category}`}
          >
            Explore {design.name} <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
        <div className={styles.visual} data-reveal>
          <div className={styles.frame}>
            {designs.map(({ name, photo }, index) => (
              <Image
                key={name}
                src={photo.src}
                alt={index === active ? photo.alt : ""}
                data-active={index === active}
                aria-hidden={index !== active}
                fill
                sizes="(max-width: 767px) 100vw, 58vw"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
