import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { homeContent } from "@/lib/home-content";
import { Accordion } from "./ui";

export function SiteFaq({
  items,
  contactPage = false,
}: {
  items?: readonly { question: string; answer: string }[];
  contactPage?: boolean;
}) {
  return (
    <section id="faq" className="forma-faq" aria-labelledby="faq-heading">
      <div className="site-container forma-faq-layout">
        <div className="forma-faq-intro">
          <p className="forma-faq-label">FAQs</p>
          <h2 id="faq-heading" className="font-display">
            Frequently Asked <em>Questions</em>
          </h2>
          <p>Find answers about PVC interiors, materials and installation.</p>
          <Link
            href={contactPage ? "#contact-enquiry" : "/contact"}
            className="forma-faq-contact forma-primary-cta"
          >
            {contactPage ? "Send an Enquiry" : "Contact Us"} <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <Accordion items={items?.length ? items : homeContent.faqs} />
      </div>
    </section>
  );
}
