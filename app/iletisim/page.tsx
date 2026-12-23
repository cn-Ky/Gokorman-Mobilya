import { site } from "@/lib/data";
export const metadata = { title: "İletişim", description: "Mağaza adresi, çalışma saatleri ve teslimat bilgileri." };
export default function Page() {
  return <div className="wrap grid gap-3"><h1 className="text-4xl">İletişim</h1>
    <p><a href={`tel:${site.phone.replaceAll(" ", "")}`}>{site.phone}</a></p><p><a href={`mailto:${site.email}`}>{site.email}</a></p><p>{site.address}</p><p>{site.hours}</p>
    <h2 className="text-2xl mt-4">Teslimat</h2><p>Teslimat bölgesi, süresi ve ücreti sipariş sırasında netleştirilir.</p>
    <iframe title="Mağaza haritası" loading="lazy" className="w-full h-80 border-0" src={`https://www.google.com/maps?q=${encodeURIComponent(site.address)}&output=embed`} /></div>;
}
