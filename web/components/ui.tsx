import { Plus } from "lucide-react";
import Image from "next/image";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { DesignPreview, InteriorImage } from "@/lib/content";

export function buttonClass(variant: "primary" | "outline" = "primary") {
  return `inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium leading-5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
    variant === "primary"
      ? "border-action bg-action text-white hover:bg-navy hover:border-navy"
      : "border-foreground/25 bg-white text-foreground hover:bg-soft"
  }`;
}

export function Button({
  variant,
  className = "",
  type = "button",
  ...props
}: ComponentPropsWithoutRef<"button"> & { variant?: "primary" | "outline" }) {
  return (
    <button
      type={type}
      className={`${buttonClass(variant)} ${className}`}
      {...props}
    />
  );
}

export function SectionHeading({
  title,
  subtitle,
  id,
}: {
  title: string;
  subtitle?: string;
  id?: string;
}) {
  return (
    <div className="mb-5 text-center md:mb-7">
      <h2 id={id} className="text-xl font-medium leading-tight md:text-[28px]">
        {title}
      </h2>
      {subtitle && (
        <p className="mx-auto mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function CategoryTile({
  title,
  image,
  href,
}: {
  title: string;
  image: InteriorImage;
  href: string;
}) {
  return (
    <a href={href} className="group block text-center">
      <div className="relative aspect-square overflow-hidden rounded-card bg-panel md:aspect-[5/4]">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(max-width: 767px) 45vw, 240px"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>
      <span className="mt-2 block text-xs font-bold uppercase tracking-wide">
        {title}
      </span>
    </a>
  );
}

export function ProductCard({
  design,
  action,
}: {
  design: DesignPreview;
  action: ReactNode;
}) {
  return (
    <article className="overflow-hidden rounded-card border border-line bg-white">
      <div className="relative aspect-[4/3] bg-panel">
        <Image
          src={design.image.src}
          alt={design.image.alt}
          fill
          sizes="(max-width: 767px) 90vw, 330px"
          className="object-cover"
        />
      </div>
      <div className="p-4">
        <p className="text-xs font-bold text-muted">{design.category}</p>
        <h3 className="my-2 text-base font-bold">{design.name}</h3>
        {action}
      </div>
    </article>
  );
}

export function PromoCard({
  title,
  description,
  image,
  action,
}: {
  title: string;
  description: string;
  image: InteriorImage;
  action: ReactNode;
}) {
  return (
    <article className="relative isolate flex min-h-64 items-center overflow-hidden rounded-card bg-navy px-5 py-8 text-white sm:min-h-[380px] sm:px-12">
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes="(max-width: 1184px) 100vw, 1160px"
        className="-z-20 object-cover"
        preload
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/90 via-black/65 to-black/15" />
      <div className="max-w-xl">
        <h2 className="font-display text-3xl leading-tight md:text-5xl">
          {title}
        </h2>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/95 md:text-base">
          {description}
        </p>
        <div className="mt-6">{action}</div>
      </div>
    </article>
  );
}

export function Accordion({
  items,
}: {
  items: readonly { question: string; answer: string }[];
}) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map(({ question, answer }) => (
        <details key={question} className="group">
          <summary className="flex list-none items-center justify-between gap-4 px-3 py-4 text-sm font-bold [&::-webkit-details-marker]:hidden">
            {question}
            <Plus
              size={18}
              className="shrink-0 text-action transition-transform group-open:rotate-45"
              aria-hidden
            />
          </summary>
          <p className="px-3 pb-4 text-sm leading-relaxed text-muted">
            {answer}
          </p>
        </details>
      ))}
    </div>
  );
}

export function Input({
  label,
  id,
  ...props
}: ComponentPropsWithoutRef<"input"> & { label: string; id: string }) {
  return (
    <label htmlFor={id} className="grid gap-1.5 text-sm font-bold">
      {label}
      <input
        id={id}
        className="min-h-11 w-full rounded-card border border-foreground/25 bg-white px-3 font-medium"
        {...props}
      />
    </label>
  );
}
