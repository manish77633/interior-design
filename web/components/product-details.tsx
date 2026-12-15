"use client";

import { useState, type ReactNode } from "react";

export function ProductDetails({
  panels,
}: {
  panels: { label: string; content: ReactNode }[];
}) {
  const [selected, setSelected] = useState(0);
  return (
    <div className="product-information">
      <div
        className="product-section-nav"
        role="group"
        aria-label="Product information"
      >
        {panels.map(({ label }, index) => (
          <button
            type="button"
            key={label}
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            {label}
          </button>
        ))}
      </div>
      <section
        className="product-information-copy"
        aria-label={panels[selected].label}
      >
        {panels[selected].content}
      </section>
    </div>
  );
}
