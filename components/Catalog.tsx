"use client";
import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart, faScaleBalanced } from "@fortawesome/free-solid-svg-icons";
import { Product, tl } from "@/lib/data";
import { Card } from "./Card";
const filters = [["category", "Kategori"], ["room", "Oda"], ["brand", "Marka"], ["condition", "Durum"]] as const;
export function Catalog({ initial, live }: { initial: Record<string, string>; live: Product[] }) {
  const uniq = (k: "category" | "room" | "brand" | "condition") => [...new Set(live.map((p) => p[k]))];
  const [f, setF] = useState<Record<string, string>>(initial);
  const [fav, setFav] = useState<string[]>([]);
  const [cmp, setCmp] = useState<string[]>([]);
  useEffect(() => { try { setFav(JSON.parse(localStorage.getItem("fav") ?? "[]")); } catch {} }, []);
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));
  const toggleFav = (s: string) => {
    const next = fav.includes(s) ? fav.filter((x) => x !== s) : [...fav, s];
    setFav(next);
    try { localStorage.setItem("fav", JSON.stringify(next)); } catch {}
  };
  const list = live.filter((p) =>
    filters.every(([k]) => !f[k] || p[k] === f[k]) &&
    p.name.toLocaleLowerCase("tr").includes((f.q ?? "").toLocaleLowerCase("tr")) &&
    p.price >= Number(f.min || 0) && p.price <= Number(f.max || Infinity) &&
    (!f.sale || !!p.oldPrice) && (!f.fav || fav.includes(p.slug))
  ).sort((a, b) => f.sort === "up" ? a.price - b.price : f.sort === "down" ? b.price - a.price : 0);
  const compared = live.filter((p) => cmp.includes(p.slug));
  return <>
    <details className="mb-6 md:open" open>
      <summary className="cursor-pointer font-semibold mb-3">Filtreler</summary>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <input className="field" aria-label="Ürün ara" placeholder="Ürün ara" value={f.q ?? ""} onChange={(e) => set("q", e.target.value)} />
        {filters.map(([k, label]) => <select key={k} aria-label={label} className="field" value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)}>
          <option value="">{label}: tümü</option>{uniq(k).map((v) => <option key={v}>{v}</option>)}
        </select>)}
        <input className="field" type="number" min="0" aria-label="En düşük fiyat" placeholder="En düşük fiyat" onChange={(e) => set("min", e.target.value)} />
        <input className="field" type="number" min="0" aria-label="En yüksek fiyat" placeholder="En yüksek fiyat" onChange={(e) => set("max", e.target.value)} />
        <select className="field" aria-label="Sırala" onChange={(e) => set("sort", e.target.value)}>
          <option value="">Önerilen sıra</option><option value="up">Fiyat artan</option><option value="down">Fiyat azalan</option>
        </select>
        <label><input type="checkbox" checked={!!f.sale} onChange={(e) => set("sale", e.target.checked ? "1" : "")} /> İndirimdekiler</label>
        <label><input type="checkbox" checked={!!f.fav} onChange={(e) => set("fav", e.target.checked ? "1" : "")} /> Favorilerim</label>
      </div>
    </details>
    {list.length === 0 && <p>Bu filtrelere uyan ürün yok. Filtreleri azaltarak tekrar deneyin.</p>}
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((p) => <article key={p.slug}>
        <Card p={p} />
        <div className="flex gap-4 mt-2 text-sm">
          <button aria-pressed={fav.includes(p.slug)} onClick={() => toggleFav(p.slug)} className="aria-pressed:text-brass"><FontAwesomeIcon icon={faHeart} fixedWidth /> Favori</button>
          <button aria-pressed={cmp.includes(p.slug)} disabled={!cmp.includes(p.slug) && cmp.length === 3} onClick={() => setCmp(cmp.includes(p.slug) ? cmp.filter((x) => x !== p.slug) : [...cmp, p.slug])} className="aria-pressed:text-brass disabled:opacity-40"><FontAwesomeIcon icon={faScaleBalanced} fixedWidth /> Karşılaştır</button>
        </div>
      </article>)}
    </div>
    {compared.length > 1 && <div className="overflow-x-auto mt-10"><table className="w-full text-left border-t border-walnut">
      <tbody>{([["Ürün", "name"], ["Fiyat", "price"], ["Ölçü", "size"], ["Renk", "color"], ["Malzeme", "material"], ["Durum", "condition"]] as const).map(([label, k]) =>
        <tr key={k} className="border-b border-walnut/30"><th className="py-2 pr-4">{label}</th>{compared.map((p) => <td key={p.slug} className="pr-4">{k === "price" ? tl(p.price) : p[k]}</td>)}</tr>)}
      </tbody></table></div>}
  </>;
}
