import Link from "next/link";
import { liveProducts } from "@/lib/db";
import { Card } from "@/components/Card";
export default async function Home() {
  const live = await liveProducts();
  return <>
    <section className="bg-ink text-ivory"><div className="wrap !py-20 grid gap-10 md:grid-cols-[3fr_2fr] items-center">
      <div><h1 className="text-5xl md:text-7xl font-light leading-tight">Evinizin ölçüsünde.</h1>
        <p className="my-6 text-lg max-w-md">Özel ölçü mutfak ve mobilya. Ölçülerinizi gönderin, malzeme seçiminize göre teklifinizi hazırlayalım.</p>
        <div className="flex flex-wrap gap-3"><Link href="/talep" className="btn">Teklif isteyin</Link><Link href="/urunler" className="btn !bg-transparent !text-ivory border border-brass">Ürünlere bakın</Link></div></div>
      <img src="/mark.png" alt="" className="w-64 md:w-full mx-auto" /></div></section>
    <section className="wrap"><h2 className="text-3xl mb-6">Projeniz nasıl ilerler</h2>
      <ol className="grid gap-6 sm:grid-cols-4">{[["Ölçü", "Duvar ölçülerinizi formdan iletin."], ["Teklif", "Malzeme ve fiyatı yazılı alın."], ["Üretim", "Onayınızla üretime geçilir."], ["Montaj", "Yerinde kurulum ve son kontrol."]].map(([t, d], i) => <li key={t} className="border-t-2 border-brass pt-3"><h3 className="font-display text-xl">{i + 1}. {t}</h3><p>{d}</p></li>)}</ol></section>
    <section className="wrap"><h2 className="text-3xl mb-4">Odaya göre bakın</h2><div className="flex flex-wrap gap-3">{[...new Set(live.map((p) => p.room))].map((r) => <Link key={r} className="btn" href={`/urunler?room=${encodeURIComponent(r)}`}>{r}</Link>)}</div></section>
    <section className="wrap"><h2 className="text-3xl mb-6">Yeni eklenenler</h2><div className="grid gap-8 sm:grid-cols-3">{live.slice(-3).reverse().map((p) => <Card key={p.slug} p={p} />)}</div></section>
  </>;
}
