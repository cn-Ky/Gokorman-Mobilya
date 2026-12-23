import Link from "next/link";
import { Product, tl } from "@/lib/data";
import { Art } from "./Art";
export function Photo({ p }: { p: Product }) {
  return <div className="arch dark aspect-[4/5] overflow-hidden grid place-items-center">
    {p.image ? <img src={p.image} alt={p.name} className="size-full object-cover" /> : <Art kind={p.category} />}
  </div>;
}
export function Card({ p }: { p: Product }) {
  return <Link href={`/urunler/${p.slug}`} className="tile group block text-center">
    <Photo p={p} />
    <h3 className="text-2xl mt-5">{p.name}</h3>
    <p className="text-sm opacity-70">{p.condition}, {p.material}</p>
    <p className="mt-2 text-lg font-medium">{tl(p.price)} {p.oldPrice && <s className="font-light opacity-60">{tl(p.oldPrice)}</s>}</p>
    <span className="block mx-auto mt-3 h-px w-10 bg-walnut transition-all duration-500 group-hover:w-full" />
  </Link>;
}
