import { RequestForm } from "@/components/RequestForm";
export const metadata = { title: "Teklif ve talep", description: "Mutfak teklifi, rezervasyon veya ikinci el ürün satışı için yazın." };
export default async function Page({ searchParams }: { searchParams: Promise<{ tip?: string; urun?: string }> }) {
  const { tip = "Mutfak teklifi", urun = "" } = await searchParams;
  return <div className="wrap"><h1 className="text-4xl mb-6">Teklif ve talep formu</h1><RequestForm key={tip + urun} type={tip} product={urun} /></div>;
}
