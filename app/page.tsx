import Link from "next/link";
import { liveProducts } from "@/lib/db";
import { Card } from "@/components/Card";
import { Art } from "@/components/Art";
import { Room } from "@/components/Room";

const steps = [["Ölçü", "Duvar ölçülerinizi formdan iletin."], ["Teklif", "Malzeme ve fiyatı yazılı alın."], ["Üretim", "Onayınızla üretime geçilir."], ["Montaj", "Yerinde kurulum ve son kontrol."]];
const woods = ["Masif meşe", "Ceviz kaplama", "Kayın", "Gürgen", "Keten", "Kuvars", "Granit", "Lake"];

export default async function Home() {
  const live = await liveProducts();
  const rooms = [...new Set(live.map((p) => p.room))];
  return <>
    <section className="dark"><div className="wrap grid gap-12 lg:grid-cols-[1fr_1.15fr] items-center min-h-[88vh]">
      <div className="rise">
        <h1 className="text-6xl sm:text-7xl xl:text-8xl leading-[.95]">Evinizin ölçüsünde.</h1>
        <p className="my-8 text-xl font-light max-w-md leading-relaxed">Duvarınızı ayarlayın, rengini seçin. Mutfağınız çizilsin, biz üretelim.</p>
        <Link href="/urunler" className="underline underline-offset-8 decoration-brass">Hazır ürünlere bakın</Link>
      </div>
      <Room />
    </div></section>
    <div className="bg-brass text-ink overflow-hidden py-4" aria-hidden="true"><div className="marquee font-display italic text-2xl">
      {[...woods, ...woods].map((w, i) => <span key={i} className="whitespace-nowrap">{w}<span className="mx-8 not-italic text-sm">◆</span></span>)}
    </div></div>
    <section className="wrap"><h2 className="text-5xl mb-10">Hangi oda?</h2>
      <div className="grid gap-5 sm:grid-cols-3">{rooms.map((r) => <Link key={r} href={`/urunler?room=${encodeURIComponent(r)}`} className="tile arch dark overflow-hidden aspect-[3/4] flex flex-col justify-end text-center pb-8">
        <Art kind={live.find((p) => p.room === r)!.category} /><span className="font-display text-3xl">{r}</span></Link>)}</div></section>
    <section className="wrap"><div className="flex flex-wrap items-end justify-between gap-4 mb-10"><h2 className="text-5xl">Yeni eklenenler</h2><Link href="/urunler" className="btn">Tüm ürünler</Link></div>
      <div className="grid gap-10 sm:grid-cols-3">{live.slice(-3).reverse().map((p) => <div key={p.slug} className="unveil"><Card p={p} /></div>)}</div></section>
    <section className="dark"><div className="wrap !py-24"><h2 className="text-5xl mb-14">Ölçüden montaja</h2>
      <div className="tape h-5 border-b border-brass bg-[repeating-linear-gradient(90deg,#c59d61_0_1px,transparent_1px_14px)]" />
      <ol className="grid gap-8 sm:grid-cols-4 mt-6">{steps.map(([t, d], i) => <li key={t}><span className="font-display italic text-brass text-5xl">{i + 1}</span><h3 className="text-2xl my-2">{t}</h3><p className="font-light">{d}</p></li>)}</ol>
      <Link href="/talep" className="btn mt-14">Teklif isteyin</Link></div></section>
  </>;
}
