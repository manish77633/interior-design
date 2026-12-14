import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { photos } from "@/lib/home-content";
import { content } from "@/lib/content";
import { buttonClass } from "@/components/ui";

export const metadata: Metadata = { title: "About Us" };
export default function AboutPage() {
  return (
    <div className="site-container grid gap-6 py-9 md:grid-cols-2 md:items-center md:py-12">
      <div>
        <h1 className="text-3xl font-extrabold">About {content.brand}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {content.footer.description}
        </p>
        <h2 className="mt-6 text-lg font-bold">How a project starts</h2>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-muted">
          <li>Share your location, room and ideas.</li>
          <li>Discuss measurements, materials and finish options.</li>
          <li>Review the scope and estimate before deciding.</li>
        </ol>
        <Link href="/quote" className={`${buttonClass()} mt-6`}>
          Get Free Quote
        </Link>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-panel">
        <Image
          src={photos.finishes.src}
          alt={photos.finishes.alt}
          fill
          sizes="(max-width: 767px) 100vw, 550px"
          className="object-cover"
        />
      </div>
    </div>
  );
}
