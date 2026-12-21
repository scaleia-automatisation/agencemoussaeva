import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getSiteSettings } from "@/lib/settings";
import { getServices } from "@/lib/catalog";
import { buildServicesMenu } from "@/lib/nav";

export default async function NotFound() {
  const [settings, services] = await Promise.all([getSiteSettings(), getServices()]);
  const menu = buildServicesMenu(services);
  return (
    <>
      <Header servicesMenu={menu} />
      <main id="contenu" className="relative isolate overflow-hidden">
        <div className="bloom left-[-8%] top-[-10%] h-[30rem] w-[30rem] bg-ciel" />
        <div className="bloom right-[-6%] bottom-[-10%] h-[26rem] w-[26rem] bg-lagon" />
        <div className="shell flex min-h-[80svh] flex-col justify-center pb-20 pt-36">
          <p className="font-semibold text-ardoise">Erreur 404</p>
          <h1 className="mt-4 max-w-[16ch] text-[clamp(2.4rem,5.4vw,4.5rem)] font-extrabold leading-[1.0] tracking-[-0.04em]">Cette page n'existe pas ou a été déplacée.</h1>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/" className="btn btn-primary">Revenir à l'accueil</Link>
            <Link href="/services" className="btn btn-light">Voir nos services</Link>
          </div>
        </div>
      </main>
      <Footer settings={settings} servicesMenu={menu} />
    </>
  );
}
