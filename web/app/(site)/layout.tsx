import { BackToTopButton, SiteHeader, WhatsAppLink } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getWhatsAppUrl } from "@/lib/contact";
import { getCategories } from "@/lib/catalog";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const whatsappUrl = getWhatsAppUrl();
  const services = (await getCategories()).map(
    ({ slug, name, description }) => ({ id: slug, name, description }),
  );
  return (
    <>
      <SiteHeader services={services} />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter whatsappUrl={whatsappUrl} />
      <BackToTopButton />
      <WhatsAppLink href={whatsappUrl} floating />
    </>
  );
}
