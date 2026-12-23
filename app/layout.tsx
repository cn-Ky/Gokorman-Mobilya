import type { Metadata } from "next";
import Link from "next/link";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { site, waLink } from "@/lib/data";
import "./globals.css";
config.autoAddCss = false;
export const dynamic = "force-dynamic";
export const metadata: Metadata = { metadataBase: new URL(site.url), title: { default: `${site.name} | Mobilya ve özel ölçü mutfak`, template: `%s | ${site.name}` }, description: "Özel ölçü mutfak, mobilya ve seçilmiş ikinci el ürünler.", openGraph: { locale: "tr_TR", type: "website" }, alternates: { canonical: "./" } };
const nav = [["/urunler", "Ürünler"], ["/urunler?condition=İkinci el", "İkinci el"], ["/urunler?sale=1", "Kampanyalar"], ["/talep", "Teklif al"], ["/iletisim", "İletişim"], ["/marka", "Marka"]];
export default function Layout({ children }: { children: React.ReactNode }) {
  const ld = { "@context": "https://schema.org", "@type": "FurnitureStore", name: site.name, telephone: site.phone, address: site.address, url: site.url };
  return <html lang="tr"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300;500&family=Source+Sans+3:wght@400;600&display=swap" /></head>
    <body>
      <header className="bg-ink text-ivory"><nav className="mx-auto max-w-6xl px-5 py-4 flex flex-wrap gap-x-6 gap-y-2 items-center">
        <Link href="/" className="mr-auto"><img src="/logo.png" alt={site.name} className="h-12" /></Link>
        {nav.map(([h, t]) => <Link key={t} href={h}>{t}</Link>)}
      </nav></header>
      <main>{children}</main>
      <footer className="bg-ink text-ivory"><div className="wrap"><p>{site.address}</p><p>{site.phone}, {site.email}</p><p>{site.hours}</p><p className="mt-3 text-sm"><Link href="/yonetim" className="underline mr-3">Yönetim</Link>Tanıtım amaçlı demo; ürün ve iletişim bilgileri örnektir. Favorileriniz yalnızca tarayıcınızda saklanır.</p></div></footer>
      <a href={waLink("Merhaba, bilgi almak istiyorum.")} aria-label="WhatsApp ile yazın" className="fixed right-4 bottom-4 size-14 grid place-items-center rounded-full bg-walnut text-white text-2xl border-2 border-white"><FontAwesomeIcon icon={faWhatsapp} /></a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </body></html>;
}
