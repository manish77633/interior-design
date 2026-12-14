import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { content } from "@/lib/content";
import { buttonClass } from "./ui";

export function SiteFooter({ whatsappUrl }: { whatsappUrl: string | null }) {
  return (
    <footer>
      <section
        id="services"
        className="site-container border-t border-line py-9 md:py-13"
        aria-labelledby="services-heading"
      >
        <h2
          id="services-heading"
          className="text-xl font-extrabold md:text-2xl"
        >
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
        <h2 className="mt-7 text-lg font-bold">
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
      <div className="bg-navy pb-16 text-white md:pb-10">
        <div className="site-container">
          <div className="grid gap-7 py-9 sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1.2fr]">
            <div>
              <Link href="/" className="text-xl font-extrabold">
                {content.brand}
              </Link>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/80">
                Custom PVC work for walls, ceilings, kitchens, storage and
                furniture.
              </p>
            </div>
            <nav
              aria-label="Footer links"
              className="flex flex-col items-start gap-2 text-sm"
            >
              <h2 className="font-extrabold">Explore</h2>
              <Link href="/designs">PVC services</Link>
              <Link href="/work">{content.navigation.work}</Link>
              <Link href="/about">About</Link>
              <Link href="/#faq">Help</Link>
              <Link href="/privacy">Privacy policy</Link>
            </nav>
            <section id="contact" aria-labelledby="contact-heading">
              <h2 id="contact-heading" className="font-extrabold">
                Contact
              </h2>
              <p className="my-2 text-sm leading-relaxed text-white/80">
                Tell us what you’d like to make and where the work will happen.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Link href="/quote" className={buttonClass()}>
                  {content.navigation.quote}
                </Link>
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-full border border-white/40 px-4 text-sm font-bold"
                  >
                    <MessageCircle size={17} className="mr-1.5" aria-hidden />
                    WhatsApp
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <Link
                    href="/contact"
                    className="text-xs font-bold text-white/90"
                  >
                    Contact form
                  </Link>
                )}
              </div>
            </section>
          </div>
          <div className="border-t border-white/20 pt-4 text-xs text-white/80">
            © {content.brand}
          </div>
        </div>
      </div>
    </footer>
  );
}
