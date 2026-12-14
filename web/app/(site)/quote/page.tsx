import type { Metadata } from "next";
import { QuoteForm } from "@/components/quote-form";

export const metadata: Metadata = { title: "Get Free Quote" };
export default async function QuotePage({ searchParams }: PageProps<"/quote">) {
  const params = await searchParams;
  return (
    <section className="site-container py-8 md:py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-extrabold">
          {params.intent === "visit"
            ? "Request a Site Visit"
            : "Get Free Quote"}
        </h1>
        <p className="mb-5 mt-2 text-sm text-muted">
          Tell us which room or service you want to plan.
        </p>
        <QuoteForm
          category={
            typeof params.category === "string"
              ? params.category.slice(0, 100)
              : undefined
          }
          project={
            typeof params.project === "string"
              ? params.project.slice(0, 100)
              : undefined
          }
          visit={params.intent === "visit"}
        />
      </div>
    </section>
  );
}
