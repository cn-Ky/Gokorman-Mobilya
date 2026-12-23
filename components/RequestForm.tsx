"use client";
import { useActionState, useState } from "react";
import { createRequest, State } from "@/app/actions";
import { waLink } from "@/lib/data";
export function RequestForm({ type, product, wall, color }: { type: string; product: string; wall: string; color: string }) {
  const [state, action, pending] = useActionState<State, FormData>(createRequest, {});
  const [v, setV] = useState<Record<string, string>>({ Talep: type, Ürün: product, "Duvar 1 (cm)": wall, Renk: color });
  const bind = (name: string) => ({ name, className: "field", value: v[name] ?? "", onChange: (e: { target: { value: string } }) => setV((s) => ({ ...s, [name]: e.target.value })) });
  if (state.ok) return <div role="status"><p className="text-xl mb-4">Talebiniz kaydedildi. Takip numaranız: {state.ok}</p><a className="btn" href={waLink(`${state.ok} numaralı talebim için fotoğraf göndermek istiyorum.`)}>WhatsApp ile fotoğraf gönderin</a></div>;
  const input = (n: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => <label key={n} className="grid gap-1">{n}<input {...bind(n)} {...extra} /></label>;
  const select = (n: string, o: string[]) => <label key={n} className="grid gap-1">{n}<select {...bind(n)}>{o.map((x) => <option key={x}>{x}</option>)}</select></label>;
  return <form action={action} className="grid gap-4 max-w-xl">
    {select("Talep", ["Mutfak teklifi", "Proje teklifi", "Ürün rezervasyonu", "İkinci el ürün satışı", "Soru"])}
    {input("Ad soyad", { required: true, minLength: 3 })}{input("Telefon", { required: true, type: "tel", pattern: "[0-9+ ]{10,17}" })}{input("Ürün")}
    <div className="grid grid-cols-3 gap-2 items-end">{["Duvar 1 (cm)", "Duvar 2 (cm)", "Tavan (cm)"].map((n) => input(n, { type: "number", min: 0 }))}</div>
    {select("Kapak", ["Kararsızım", "Lake", "Membran", "Akrilik", "Masif"])}{select("Tezgâh", ["Kararsızım", "Kuvars", "Granit", "Laminat", "Ahşap"])}{select("Renk", ["Kararsızım", "Beyaz", "Antrasit", "Meşe", "Ceviz", "Yeşil"])}
    <label className="grid gap-1">Açıklama<textarea rows={4} {...bind("Açıklama")} /></label>
    {state.error && <p role="alert">{state.error}</p>}
    <button className="btn" disabled={pending}>{pending ? "Gönderiliyor" : "Talebi gönder"}</button></form>;
}
