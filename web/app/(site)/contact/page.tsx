import { ArrowUpRight, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import { QuoteForm } from "@/components/quote-form";
import { getWhatsAppUrl } from "@/lib/contact";

export const metadata: Metadata = { title: "Contact" };
export default function ContactPage() {
  const url = getWhatsAppUrl();
  return (
    <section className="site-container py-8 md:py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-extrabold">Contact Us</h1>
        <p className="mt-2 text-sm text-muted">
          Share your project details and location so we can discuss your
          options.
        </p>
        {url && (
          <a
            className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-[#165c40]"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={17} className="mr-1.5" aria-hidden />
            Chat on WhatsApp{" "}
            <ArrowUpRight size={14} className="ml-1" aria-hidden />
          </a>
        )}
        <div className="mt-5">
          <QuoteForm prefix="contact" />
        </div>
      </div>
    </section>
  );
}
