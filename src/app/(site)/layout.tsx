import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { RevealObserver } from "@/components/RevealObserver";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { organizationJsonLd } from "@/lib/seo";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-nuit">
        Aller au contenu
      </a>
      <Header />
      <main id="contenu">{children}</main>
      <Footer settings={settings} />
      <WhatsAppButton number={settings.contact.whatsapp} />
      <RevealObserver />
      <JsonLd data={organizationJsonLd(settings)} />
    </>
  );
}
