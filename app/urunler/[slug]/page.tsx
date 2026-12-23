import Link from "next/link";
import { notFound } from "next/navigation";
import { liveProducts } from "@/lib/db";
import { tl, waLink } from "@/lib/data";
import { Card, Photo } from "@/components/Card";
type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => { const { slug } = await params; return (await liveProducts()).find((p) => p.slug === slug); };
export async function generateMetadata({ params }: Props) { const p = await find(params); return { title: p?.name, description: p?.text }; }
export default async function Page({ params }: Props) {
  const p = await find(params);
  if (!p) notFound();
  const related = (await liveProducts()).filter((x) => x.room === p.room && x.slug !== p.slug).slice(0, 3);
  return <div className="wrap">
    <nav aria-label="Sayfa yolu" className="mb-4 text-sm"><Link href="/urunler">Ürünler</Link> / {p.name}</nav>
    <div className="grid gap-8 md:grid-cols-2"><Photo p={p} />
      <div><h1 className="text-4xl">{p.name}</h1><p className="my-3">{p.text}</p><p className="text-2xl font-semibold">{tl(p.price)}</p>
        <dl className="my-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">{[["Ölçü", p.size], ["Renk", p.color], ["Malzeme", p.material], ["Durum", p.condition], ["Stok", `${p.stock} adet`]].map(([k, v]) => <div key={k} className="contents"><dt className="font-semibold">{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className="flex flex-wrap gap-3"><a className="btn" href={waLink(`Merhaba, ${p.name} hakkında bilgi almak istiyorum.`)}>WhatsApp ile sorun</a>
          <Link className="btn" href={`/talep?tip=Ürün rezervasyonu&urun=${encodeURIComponent(p.name)}`}>Rezervasyon isteyin</Link></div>
      </div></div>
    {related.length > 0 && <><h2 className="text-2xl mt-12 mb-4">Birlikte kullanabileceğiniz ürünler</h2><div className="grid gap-8 sm:grid-cols-3">{related.map((x) => <Card key={x.slug} p={x} />)}</div></>}
  </div>;
}
