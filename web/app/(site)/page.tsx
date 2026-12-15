import type { Metadata } from "next";
import { HomeServices } from "@/components/site-footer";
import { HomeSections } from "@/components/home-sections";
import { getHome } from "@/lib/api";
import { content } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const data = await getHome();
  const canonical = siteUrl();
  const business = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: content.brand,
    url: canonical?.href,
    description:
      "Custom PVC interiors, wall panels, ceilings, modular kitchens and furniture.",
  };
  const faq = data?.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: data.faqs.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      }
    : null;
  return (
    <>
      <h1 className="sr-only">{content.brand} – Custom PVC interiors</h1>
      {canonical && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faq ? [business, faq] : business).replaceAll(
              "<",
              "\\u003c",
            ),
          }}
        />
      )}
      <HomeSections data={data} />
      <HomeServices />
    </>
  );
}
