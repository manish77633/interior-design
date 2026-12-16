import Image, { getImageProps } from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight, Award, CalendarDays, Clock, Layers, Mail, MapPin,
  MessageCircle, Monitor, Phone, Ruler, Wrench, Zap,
} from "lucide-react";
import { ContactMotion } from "@/components/contact-motion";
import { QuoteForm } from "@/components/quote-form";
import { SiteFaq } from "@/components/site-faq";
import { buttonClass } from "@/components/ui";
import { getHome } from "@/lib/api";
import { getWhatsAppUrl } from "@/lib/contact";
import { photos } from "@/lib/home-content";
import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Talk to Forma PVC about your interior project, request a quote or arrange a site visit.",
};

const visit = "/quote?intent=visit";
const benefits = [
  { Icon: Award, label: "Expert consultation" },
  { Icon: Layers, label: "Custom design support" },
  { Icon: MessageCircle, label: "Personalised assistance" },
];
const { props: receptionImage } = getImageProps({
  src: "/designs/hero/contact-reception.webp",
  alt: "",
  fill: true,
  sizes: "100vw",
});
const steps = [
  { Icon: MessageCircle, title: "Share your requirements", copy: "Tell us about your space and what you’re planning." },
  { Icon: Ruler, title: "Site visit and measurement", copy: "We can check dimensions, access and installation requirements." },
  { Icon: Monitor, title: "Design and customisation", copy: "Review layout, material and finish options before approving your quote." },
  { Icon: Wrench, title: "Manufacturing and installation", copy: "We prepare and install the approved interior solution." },
];
export default async function ContactPage() {
  const home = await getHome();
  const whatsapp = getWhatsAppUrl();
  const phone = process.env.BUSINESS_PHONE_NUMBER?.replace(/[\s()-]/g, "");
  const email = process.env.BUSINESS_EMAIL?.trim();
  const address = process.env.BUSINESS_ADDRESS?.trim();
  const hours = process.env.BUSINESS_OPENING_HOURS?.trim();
  const serviceAreas = process.env.BUSINESS_SERVICE_AREAS?.trim();
  const cities = Array.from(new Set(serviceAreas?.split(/[,\n]/).map((city) => city.trim()).filter(
    (city) => city.length >= 2 && city.length <= 90,
  )));
  const mapQuery = address ? encodeURIComponent(address) : null;
  const options = [
    { Icon: Phone, title: "Call Us", copy: "Talk through your project with our team.", href: phone && /^\+?\d{8,15}$/.test(phone) ? `tel:${phone}` : null },
    { Icon: MessageCircle, title: "WhatsApp", copy: "Chat with us about your project.", href: whatsapp },
    { Icon: Mail, title: "Email Us", copy: "Send your requirements and questions.", href: email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? `mailto:${email}` : null },
    { Icon: CalendarDays, title: "Book a Site Visit", copy: "Ask us to visit and measure your space.", href: visit },
  ];

  return (
    <div className={styles.page} data-contact-page>
      <ContactMotion />
      <section className={styles.hero} aria-labelledby="contact-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow} data-contact-intro>Contact Us</p>
          <h1 id="contact-title" className="font-display">
            <span><span data-contact-intro>Get in touch</span></span>{" "}
            <span><span data-contact-intro>with <em>Forma PVC</em></span></span>
          </h1>
          <p data-contact-intro>Have a project in mind? We’re here to help you with the right PVC interior solutions.</p>
        </div>
        <div className={styles.heroVisual}>
          <div className={styles.heroImage} data-contact-hero-image>
            <picture>
              <source media="(max-width: 767px)" srcSet={receptionImage.srcSet ?? receptionImage.src} sizes={receptionImage.sizes} />
              <Image src="/designs/hero/interiors-poster.webp" alt="" fill loading="eager" fetchPriority="high" sizes="66vw" />
            </picture>
          </div>
          <svg className={styles.heroContours} viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="contact-hero-ribbon" x2="0" y2="1">
                <stop stopColor="#f8dfc1" />
                <stop offset="1" stopColor="#b97640" />
              </linearGradient>
            </defs>
            <path fill="url(#contact-hero-ribbon)" d="M0 158C93 34 213 170 400 0V29C232 168 98 62 0 187Z" />
            <g fill="none" stroke="#fff0db" strokeWidth=".75">
              <path d="M0 163C93 38 213 174 400 5M0 169C93 44 213 180 400 11M0 175C93 50 213 186 400 17M0 181C93 56 213 192 400 23" />
            </g>
            <path fill="#f7e6d5" d="M0 394C157 331 245 423 400 340V361C245 433 157 352 0 400Z" />
          </svg>
        </div>
        <ul className={styles.benefits}>
          {benefits.map(({ Icon, label }, index) => (
            <li key={label} data-contact-benefit>
              <span className={index === 2 ? styles.desktopBenefit : styles.benefit}>
                <Icon size={23} aria-hidden />{label}
              </span>
              {index === 2 && <span className={styles.mobileBenefit}><Zap size={23} aria-hidden />Quick response</span>}
            </li>
          ))}
        </ul>
      </section>

      <div className={styles.shell}>
        <section className={styles.section} aria-labelledby="connect-title">
          <div className={styles.center}>
            <p className={styles.eyebrow}>Reach us</p>
            <h2 id="connect-title" className="font-display">Choose how you’d like to connect</h2>
          </div>
          <div className={styles.options} data-contact-stagger>
            {options.map(({ Icon, title, copy, href }) => {
              if (!href && Icon === Mail) return null;
              const body = <>
                <span className={styles.contactIcon}><Icon size={25} aria-hidden /></span>
                <span>
                  <strong>{title}</strong>
                  <small>{href ? copy : "Number unavailable. Please send an enquiry."}</small>
                </span>
                <span className={styles.arrow}><ArrowRight size={15} aria-hidden /></span>
              </>;
              if (!href) {
                return <a key={title} href="#contact-enquiry" className={styles.option}>{body}</a>;
              }
              return href.startsWith("/") ? (
                <Link key={title} href={href} className={styles.option}>{body}</Link>
              ) : (
                <a key={title} href={href} className={styles.option} target={href === whatsapp ? "_blank" : undefined} rel={href === whatsapp ? "noopener noreferrer" : undefined}>{body}</a>
              );
            })}
            {options.some(({ href }) => !href) && <a href="#contact-enquiry" className={styles.option}>
              <span className={styles.contactIcon}><MessageCircle size={25} aria-hidden /></span>
              <span><strong>Send an Enquiry</strong><small>Share your details and project requirements.</small></span>
              <span className={styles.arrow}><ArrowRight size={15} aria-hidden /></span>
            </a>}
          </div>
        </section>

        <section id="contact-enquiry" className={`${styles.section} ${styles.enquiry}`} aria-labelledby="enquiry-title">
          <div className={styles.enquiryMedia}>
            <Image src={photos.wardrobe.src} alt={photos.wardrobe.alt} fill sizes="(max-width: 767px) 92vw, 38vw" />
          </div>
          <div className={styles.formPanel}>
            <p className={styles.eyebrow}>Send us a message</p>
            <h2 id="enquiry-title" className="font-display">Tell us about your project</h2>
            <p>Share your locality, project type and what you’d like to build.</p>
            <QuoteForm prefix="contact" contact cities={cities.length ? cities : undefined} />
          </div>
        </section>

        <section id="location" className={`${styles.section} ${styles.location}`} aria-labelledby="location-title">
          <div className={styles.locationCopy}>
            <p className={styles.eyebrow}>{address ? "Visit our experience centre" : "Site visits"}</p>
            <h2 id="location-title" className="font-display">Location &amp; service areas</h2>
            <p>{address ? "Explore PVC materials, finishes and interior applications in person." : "Share your city or locality and we’ll confirm whether a site visit is available for your project."}</p>
            {address && (
              <div className={styles.locationDetail}>
                <MapPin size={21} aria-hidden />
                <div><strong>Forma PVC Experience Centre</strong><address>{address}</address></div>
              </div>
            )}
            {hours && address && (
              <div className={styles.locationDetail}>
                <Clock size={21} aria-hidden />
                <div><strong>Opening hours</strong><p>{hours}</p></div>
              </div>
            )}
            {serviceAreas && (
              <div className={styles.locationDetail}>
                <MapPin size={21} aria-hidden />
                <div><strong>Service areas</strong><p>{serviceAreas}</p></div>
              </div>
            )}
            {mapQuery ? (
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`} className={buttonClass("outline")} target="_blank" rel="noopener noreferrer">Get Directions <ArrowRight size={16} aria-hidden /></a>
            ) : (
              <Link href={visit} className={buttonClass("outline")}>Request a Site Visit <ArrowRight size={16} aria-hidden /></Link>
            )}
          </div>
          <div className={styles.locationMedia} data-contact-image>
            {mapQuery ? (
              <iframe title="Map of the Forma PVC Experience Centre" loading="lazy" src={`https://maps.google.com/maps?q=${mapQuery}&output=embed`} referrerPolicy="strict-origin-when-cross-origin" />
            ) : (
              <div className={styles.locationPlaceholder}>
                <MapPin size={29} aria-hidden />
                <p>Studio map unavailable</p>
              </div>
            )}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="process-title">
          <div className={styles.center}>
            <p className={styles.eyebrow}>How it works</p>
            <h2 id="process-title" className="font-display">From enquiry to installation</h2>
          </div>
          <ol className={styles.timeline} data-contact-timeline>
            {steps.map(({ Icon, title, copy }, index) => (
              <li key={title}>
                <span className={styles.stepIcon} data-contact-step><Icon size={26} aria-hidden /></span>
                <div><h3>{index + 1}. {title}</h3><p>{copy}</p></div>
              </li>
            ))}
          </ol>
        </section>

      </div>

      <SiteFaq items={home?.faqs} contactPage />

      <div className={`${styles.shell} ${styles.bannerShell}`}>
        <section className={styles.banner} aria-labelledby="contact-banner-title">
          <div className={styles.bannerMedia} data-contact-image>
            <Image src={photos.living.src} alt={photos.living.alt} fill sizes="(max-width: 767px) 92vw, 40vw" />
            <Image className={styles.swatches} src={photos.finishes.src} alt={photos.finishes.alt} width={190} height={130} data-contact-swatches />
          </div>
          <div className={styles.bannerCopy}>
            <p className={styles.eyebrow}>Ready to begin?</p>
            <h2 id="contact-banner-title" className="font-display">Ready to transform your space?</h2>
            <p>Let’s discuss your project and create a custom PVC interior solution for your home.</p>
            <div className={styles.bannerActions}>
              <Link href="/quote" className={buttonClass()}>Get a Free Quote <ArrowRight size={17} aria-hidden /></Link>
              <Link href={visit} className={styles.bannerSecondary}><CalendarDays size={17} aria-hidden /> Book a Site Visit</Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
