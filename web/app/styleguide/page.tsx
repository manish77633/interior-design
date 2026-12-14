import { ArrowDown } from "lucide-react";
import type { Metadata } from "next";
import { Carousel } from "@/components/carousel";
import { EnquiryPreview } from "@/components/enquiry-preview";
import {
  Accordion,
  Button,
  CategoryTile,
  Input,
  ProductCard,
  PromoCard,
  SectionHeading,
} from "@/components/ui";
import { content } from "@/lib/content";

export const metadata: Metadata = { title: "Design system" };

const swatches = [
  ["Background", "#FFFFFF", "bg-background"],
  ["Soft band", "#FBF4EC", "bg-soft"],
  ["Panel", "#FAFAFA", "bg-panel"],
  ["Text", "#2F2F2F", "bg-foreground"],
  ["Muted text", "#666666", "bg-muted"],
  ["Border", "#EEEEEE", "bg-line"],
  ["Accent", "#E8691E", "bg-accent"],
  ["Action", "#A63F07", "bg-action"],
  ["Dark panel", "#14202B", "bg-navy"],
  ["Success", "#3BA55D", "bg-success"],
] as const;

export default function StyleguidePage() {
  const { title, intro, banner, designs, faq } = content.styleguide;
  return (
    <main>
      <div className="site-container pb-9 pt-7 md:pb-14 md:pt-10">
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-line pb-4">
          <p className="text-base font-extrabold md:text-xl">{content.brand}</p>
          <a href="#components" className="text-sm font-bold text-action">
            Components <ArrowDown size={14} className="inline" aria-hidden />
          </a>
        </div>
        <div className="mb-5">
          <h1 className="text-2xl font-bold md:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-muted md:text-base">{intro}</p>
        </div>
        <PromoCard {...banner} action={<EnquiryPreview />} />
      </div>

      <section className="bg-soft py-9 md:py-14" aria-labelledby="palette">
        <div className="site-container">
          <SectionHeading
            id="palette"
            title="Colour and typography"
            subtitle="Roboto for the interface, Red Hat Display for headings, and Playfair Display for banner headlines."
          />
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5 md:gap-3">
            {swatches.map(([name, hex, tone]) => (
              <li
                key={name}
                className="rounded-card border border-line bg-white p-2"
              >
                <div
                  aria-hidden
                  className={`h-10 rounded-sm border border-line md:h-14 ${tone}`}
                />
                <span className="mt-2 block text-xs font-bold">{name}</span>
                <code className="text-xs text-muted">{hex}</code>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="site-container scroll-mt-4 py-9 md:py-14"
        id="components"
        aria-labelledby="components-heading"
      >
        <SectionHeading
          id="components-heading"
          title="Categories and design cards"
          subtitle="Sample images for layout review."
        />
        <div className="grid grid-cols-2 gap-3 md:max-w-md">
          {designs.map((design, index) => (
            <CategoryTile
              key={design.category}
              title={design.category}
              image={design.image}
              href={`#design-${index}`}
            />
          ))}
        </div>
        <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-[1fr_1fr_1.2fr] md:gap-4">
          {designs.map((design, index) => (
            <div
              id={`design-${index}`}
              key={design.name}
              className="scroll-mt-4"
            >
              <ProductCard design={design} action={<EnquiryPreview />} />
            </div>
          ))}
          <div className="col-span-2 min-w-0 md:col-span-1">
            <Carousel label="Design image examples">
              {designs.map((design) => (
                <ProductCard
                  key={design.name}
                  design={design}
                  action={<EnquiryPreview />}
                />
              ))}
            </Carousel>
          </div>
        </div>
      </section>

      <section className="bg-panel py-9 md:py-14" aria-labelledby="forms">
        <div className="site-container">
          <SectionHeading id="forms" title="Enquiry and FAQ" />
          <div className="grid gap-5 md:grid-cols-2 md:gap-10">
            <div className="space-y-4">
              <Input
                id="example-phone"
                label="Phone input"
                placeholder="Enter your phone number"
                inputMode="tel"
                type="tel"
              />
              <div className="flex flex-wrap gap-2">
                <EnquiryPreview trigger="Preview quote form" />
                <Button variant="outline" disabled>
                  WhatsApp preview
                </Button>
              </div>
            </div>
            <Accordion items={faq} />
          </div>
        </div>
      </section>
    </main>
  );
}
