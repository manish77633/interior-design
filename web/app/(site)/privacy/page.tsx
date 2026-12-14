import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy Policy" };
export default function PrivacyPage() {
  return (
    <article className="site-container py-8 md:py-12">
      <div className="max-w-3xl space-y-4 text-sm leading-relaxed">
        <h1 className="text-3xl font-extrabold">Privacy Policy</h1>
        <h2 className="text-lg font-bold">Information you send us</h2>
        <p>
          The enquiry form collects your name, phone number, locality, project
          details and any optional site photos. We use this information to
          assess the work and respond to your request.
        </p>
        <h2 className="text-lg font-bold">Enquiry access and WhatsApp</h2>
        <p>
          Enquiries and site photos are available to authorised administrators.
          If you choose WhatsApp, your conversation is also handled by WhatsApp
          under its own privacy terms.
        </p>
        <h2 className="text-lg font-bold">Questions and requests</h2>
        <p>
          To ask about your enquiry data, contact us through the{" "}
          <Link href="/contact" className="font-bold text-action">
            contact form
          </Link>
          .
        </p>
      </div>
    </article>
  );
}
