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
  return <html lang="tr"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400..600&family=Jost:wght@300;400;500&display=swap" /></head>
    <body>
      <header className="sticky top-0 z-20 bg-ink/90 backdrop-blur text-ivory border-b border-brass/30"><nav className="mx-auto max-w-7xl px-6 py-3 flex flex-wrap items-center gap-x-8 gap-y-2">
        <Link href="/" className="mr-auto"><img src="/logo.png" alt={site.name} className="h-11" /></Link>
        <div className="flex gap-7 overflow-x-auto whitespace-nowrap max-w-full py-1">{nav.map(([h, t]) => <Link key={t} href={h} className="pb-1 bg-[linear-gradient(var(--color-brass),var(--color-brass))] bg-no-repeat bg-left-bottom bg-[length:0_1px] hover:bg-[length:100%_1px] transition-all duration-300">{t}</Link>)}</div>
      </nav></header>
      <main>{children}</main>
      <footer className="dark border-t border-brass/40"><div className="wrap"><p className="font-display italic text-5xl sm:text-7xl mb-10">Gökorman</p><p>{site.address}</p><p>{site.phone}, {site.email}</p><p>{site.hours}</p><p className="mt-3 text-sm"><Link href="/yonetim" className="underline mr-3">Yönetim</Link>Tanıtım amaçlı demo; ürün ve iletişim bilgileri örnektir. Favorileriniz yalnızca tarayıcınızda saklanır.</p></div></footer>
      <a href={waLink("Merhaba, bilgi almak istiyorum.")} aria-label="WhatsApp ile yazın" className="fixed right-4 bottom-4 size-14 grid place-items-center rounded-full bg-walnut text-white text-2xl border-2 border-white"><FontAwesomeIcon icon={faWhatsapp} /></a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </body></html>;
}
