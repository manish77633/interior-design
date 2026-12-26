"use client";

import Image from "next/image";
import { useState } from "react";
import { homeContent } from "@/lib/home-content";
import styles from "./values-showcase.module.css";

const descriptions = [
  "One team from the first measurements to the final fit.",
  "Clean joins and carefully finished edges.",
  "Layouts and finishes chosen around your space.",
  "Consider how each finish will handle everyday use.",
];

export function ValuesShowcase({ brand }: { brand: string }) {
  const [active, setActive] = useState(1);

  return (
    <section className={styles.section} aria-labelledby="values-heading">
      <div className={`site-container ${styles.layout}`}>
        <div className={styles.copy}>
          <header data-reveal>
            <h2 id="values-heading" className="font-display">
              The Values That Define {brand}
            </h2>
            <p className={styles.intro}>
              From the first measurements to the final fit.
            </p>
          </header>
          <div className={styles.index} role="group" aria-label="Studio values">
            <span
              className={styles.marker}
              aria-hidden
              style={{ transform: `translateY(${active * 100}%)` }}
            />
            {homeContent.values.map(({ title }, index) => (
              <button
                className={styles.option}
                key={title}
                type="button"
                aria-pressed={index === active}
                onClick={() => setActive(index)}
              >
                <span className="font-display">{title}</span>
                {index === active && <small>{descriptions[index]}</small>}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.visual} data-reveal>
          <div className={styles.main}>
            {homeContent.values.map(({ title, image }, index) => (
              <Image
                key={title}
                src={image.src}
                alt={index === active ? image.alt : ""}
                aria-hidden={index !== active}
                data-active={index === active}
                fill
                sizes="(max-width: 767px) 100vw, 60vw"
              />
            ))}
          </div>
          <div className={styles.detail} aria-hidden>
            {homeContent.values.map(({ title, image }, index) => (
              <Image
                key={title}
                src={image.src}
                alt=""
                data-active={index === active}
                fill
                sizes="300px"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
