import { site } from "@/lib/data";
import { liveProducts } from "@/lib/db";
export const dynamic = "force-dynamic";
export default async function sitemap() { return ["", "/urunler", "/talep", "/iletisim", ...(await liveProducts()).map((p) => `/urunler/${p.slug}`)].map((u) => ({ url: site.url + u })); }
