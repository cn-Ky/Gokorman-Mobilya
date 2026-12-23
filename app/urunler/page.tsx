import { liveProducts } from "@/lib/db";
import { Catalog } from "@/components/Catalog";
export const metadata = { title: "Ürünler", description: "Mobilya ve ev ürünlerini filtreleyin, karşılaştırın." };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = await searchParams;
  return <div className="wrap"><h1 className="text-4xl mb-6">Ürünler</h1><Catalog key={JSON.stringify(q)} initial={q} live={await liveProducts()} /></div>;
}
