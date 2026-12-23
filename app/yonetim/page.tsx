import { isAdmin } from "@/lib/auth";
import { allProducts } from "@/lib/db";
import { supabase } from "@/lib/supabase";
import { addProduct, login, logout, setStatus, updateProduct } from "../actions";
export const metadata = { title: "Yönetim", robots: { index: false } };
type R = { id: number; created: string; type: string; name: string; phone: string; details: string; status: string };
export default async function Page({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  if (!(await isAdmin())) return <form action={login} className="wrap grid gap-3 !max-w-sm"><h1 className="text-3xl">Yönetim girişi</h1>
    <input type="email" name="email" required autoComplete="username" aria-label="E-posta" placeholder="E-posta" className="field" />
    <input type="password" autoComplete="current-password" name="password" required aria-label="Şifre" placeholder="Şifre" className="field" />
    {(await searchParams).hata && <p role="alert">E-posta veya şifre yanlış.</p>}<button className="btn">Giriş yap</button>
    {(await (await supabase()).auth.getUser()).data.user && <p role="alert">Bu hesabın yönetici yetkisi yok.</p>}</form>;
  const { data, error } = await (await supabase()).from("requests").select("*").order("id", { ascending: false });
  if (error) throw new Error(`Talepler okunamadı: ${error.message}`);
  const requests = data as R[];
  const products = await allProducts();
  return <div className="wrap">
    <div className="flex justify-between"><h1 className="text-3xl">Gelen talepler ({requests.length})</h1><form action={logout}><button className="underline">Çıkış yap</button></form></div>
    {!requests.length && <p className="my-4">Henüz talep yok. Teklif formundan gönderilenler burada görünür.</p>}
    {requests.map((r) => <div key={r.id} className="border-b border-walnut/30 py-4">
      <p className="font-semibold">#{r.id} {r.type}: {r.name}, <a href={`tel:${r.phone}`}>{r.phone}</a> <span className="font-normal text-sm">{new Date(r.created).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</span></p>
      <p className="whitespace-pre-line text-sm">{r.details}</p>
      <form action={setStatus} className="flex gap-2 mt-2"><input type="hidden" name="id" value={r.id} />
        <select name="status" defaultValue={r.status} key={r.status} className="field !w-auto">{["Yeni", "Arandı", "Teklif verildi", "Tamamlandı"].map((o) => <option key={o}>{o}</option>)}</select><button className="btn">Durumu kaydet</button></form></div>)}
    <h2 className="text-2xl mt-10 mb-3">Ürünler</h2><p className="text-sm mb-3">Stok 0 olan ürün siteden kalkar. Fotoğraf en fazla 4 MB.</p>
    {products.map((p) => <form key={`${p.slug}-${p.price}-${p.stock}-${p.oldPrice}`} action={updateProduct} className="grid gap-2 sm:grid-cols-6 items-end py-3 border-b border-walnut/30">
      <input type="hidden" name="slug" value={p.slug} /><strong>{p.name}</strong>
      {([["price", "Fiyat", p.price], ["oldPrice", "Eski fiyat", p.oldPrice], ["stock", "Stok", p.stock]] as const).map(([n, l, v]) => <label key={n} className="text-sm">{l}<input name={n} type="number" min="0" defaultValue={v ?? ""} className="field" /></label>)}
      <input type="file" name="image" accept="image/jpeg,image/png,image/webp" aria-label="Fotoğraf" className="text-sm" /><button className="btn">Kaydet</button></form>)}
    <h2 className="text-2xl mt-10 mb-3">Yeni ürün ekle</h2>
    <form action={addProduct} className="grid gap-3 sm:grid-cols-3">
      {[["name", "Ürün adı"], ["category", "Kategori"], ["room", "Oda"], ["brand", "Marka"], ["price", "Fiyat"], ["stock", "Stok"], ["size", "Ölçü"], ["color", "Renk"], ["material", "Malzeme"], ["text", "Açıklama"]].map(([n, l]) => <input key={n} name={n} required aria-label={l} placeholder={l} type={n === "price" || n === "stock" ? "number" : "text"} min="0" className="field" />)}
      <select name="condition" aria-label="Durum" className="field"><option>Sıfır</option><option>İkinci el</option></select>
      <input type="file" name="image" accept="image/jpeg,image/png,image/webp" aria-label="Fotoğraf" /><button className="btn">Ürünü ekle</button></form>
  </div>;
}
