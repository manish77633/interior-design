import { ArrowDownRight, ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { content } from "@/lib/content";
const footerLinks = [
  {
    title: "Explore",
    links: [
      { label: "PVC Services", href: "/services" },
      { label: content.navigation.work, href: "/work" },
      { label: "Design Ideas", href: "/designs" },
      { label: "About Us", href: "/about" },
    ],
  },
  {
    title: "Services",
    links: content.navigation.services.slice(0, 4).map(({ id, name }) => ({
      label: name,
      href: `/services#${id}`,
    })),
  },
  {
    title: "Resources",
    links: [
      { label: "FAQs", href: "/#faq" },
      { label: "Materials & Finishes", href: "/#footer-materials" },
      { label: "Project Walkthroughs", href: "/#reels-heading" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
  },
];

export function HomeServices() {
  return (
    <section
      id="services"
      className="site-container scroll-mt-24 border-t border-line py-9 md:py-13"
      aria-labelledby="services-heading"
    >
      <h2 id="services-heading" className="text-xl font-extrabold md:text-2xl">
        {content.footer.title}
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
        {content.footer.description}
      </p>
      <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 border-b border-line pb-6 md:grid-cols-3 lg:grid-cols-5">
        {content.navigation.services.map(({ id, name, description }) => (
          <div
            id={id}
            key={id}
            className="rounded-card p-2.5 text-sm target:bg-soft"
          >
            <h3 className="font-bold">{name}</h3>
            <p className="mt-1 leading-relaxed text-muted">{description}</p>
          </div>
        ))}
      </div>
      <h2 id="footer-materials" className="mt-7 scroll-mt-24 text-lg font-bold">
        Materials used in PVC interiors
      </h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {content.footer.materials.map(({ name, description }) => (
          <div className="rounded-card bg-panel p-3.5 text-sm" key={name}>
            <h3 className="font-bold">{name}</h3>
            <p className="mt-1 leading-relaxed text-muted">{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function SiteFooter({ whatsappUrl }: { whatsappUrl: string | null }) {
  return (
    <footer>
      <div className="forma-footer">
        <div className="site-container forma-footer-inner">
          <div className="forma-footer-intro">
            <Link
              href="/#hero"
              className="forma-footer-mark"
              aria-label={`${content.brand} home`}
            >
              Forma <span>PVC</span>
              <small>Interior Systems</small>
            </Link>
            <h2 className="forma-footer-title">
              Custom PVC interiors for <em>modern homes</em>
            </h2>
            <p>
              Wall panels, ceilings, kitchens and fitted furniture made for your
              space.
            </p>
          </div>
          <div className="forma-footer-main">
            {footerLinks.map(({ title, links }) => (
              <nav key={title} aria-label={`Footer ${title.toLowerCase()}`}>
                <h2>{title}</h2>
                <ul>
                  {links.map(({ label, href }) => (
                    <li key={href}>
                      <Link className="forma-footer-link" href={href}>
                        {label} <ArrowRight size={15} aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            <section
              id="contact"
              className="forma-footer-contact"
              aria-labelledby="contact-heading"
            >
              <h2 id="contact-heading">
                Let’s build <em>your space</em>
              </h2>
              <p>
                Share your room, dimensions and preferred finish for a
                customised quote.
              </p>
              <div className="forma-footer-actions">
                <Link href="/quote" className="forma-footer-quote forma-primary-cta">
                  {content.navigation.quote}{" "}
                  <ArrowDownRight size={19} aria-hidden />
                </Link>
                <Link href="/work" className="forma-footer-work">
                  {content.navigation.work} <ArrowRight size={16} aria-hidden />
                </Link>
              </div>
            </section>
          </div>
          <div className="forma-footer-bottom">
            <p>
              © {new Date().getFullYear()} {content.brand}. All rights reserved.
            </p>
            {whatsappUrl ? (
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={17} aria-hidden />
                WhatsApp <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              <Link href="/contact">
                <MessageCircle size={17} aria-hidden />
                Contact form
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
