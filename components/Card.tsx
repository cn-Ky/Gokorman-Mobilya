import Link from "next/link";
import { Product, tl } from "@/lib/data";
export function Photo({ p }: { p: Product }) {
  return <div className="aspect-[4/3] bg-ink overflow-hidden grid place-items-center">
    {p.hasImage ? <img src={`/gorsel/${p.slug}`} alt={p.name} className="size-full object-cover" /> : <img src="/mark.png" alt="" className="w-1/3 opacity-60" />}
  </div>;
}
export function Card({ p }: { p: Product }) {
  return <Link href={`/urunler/${p.slug}`} className="block">
    <Photo p={p} />
    <h3 className="font-display text-xl mt-3">{p.name}</h3>
    <p className="text-sm">{p.condition}, {p.material}</p>
    <p className="mt-1 font-semibold">{tl(p.price)} {p.oldPrice && <s className="font-normal opacity-60">{tl(p.oldPrice)}</s>}</p>
  </Link>;
}
