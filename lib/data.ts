export const site = { name: "Gökorman Mobilya", url: process.env.SITE_URL ?? "http://localhost:3000", phone: "+90 500 000 00 00", wa: "905000000000", email: "bilgi@ornek.com", address: "Örnek Mah. Örnek Cad. No: 1", hours: "Pazartesi–Cumartesi 09.00–19.00" };
export type Product = { slug: string; name: string; category: string; room: string; brand: string; price: number; oldPrice: number | null; condition: string; size: string; color: string; material: string; stock: number; text: string; image: string | null };
export const tl = (n: number) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n);
export const waLink = (m: string) => `https://wa.me/${site.wa}?text=${encodeURIComponent(m)}`;
