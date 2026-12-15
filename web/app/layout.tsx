import type { Metadata } from "next";
import { Playfair_Display, Red_Hat_Display, Roboto } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { siteIndexable, siteUrl } from "@/lib/seo";
import { SmoothScroll } from "@/components/smooth-scroll";

const roboto = Roboto({ subsets: ["latin"], variable: "--font-roboto" });
const redHat = Red_Hat_Display({
  subsets: ["latin"],
  variable: "--font-red-hat",
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: { default: "Forma PVC Studio", template: "%s | Forma PVC Studio" },
  description: "Custom PVC wall panels, ceilings, kitchens and furniture.",
  metadataBase: siteUrl(),
  robots: siteIndexable() ? undefined : { index: false, follow: false },
  openGraph: {
    title: "Forma PVC Studio",
    description: "Custom PVC wall panels, ceilings, kitchens and furniture.",
    images: ["/designs/living-room.webp"],
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${roboto.variable} ${redHat.variable} ${playfair.variable} antialiased`}
    >
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
