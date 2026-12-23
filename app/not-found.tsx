import Link from "next/link";
export default function NotFound() { return <div className="wrap"><h1 className="text-4xl mb-4">Sayfa bulunamadı</h1><p className="mb-6">Ürün satılmış veya adres değişmiş olabilir.</p><Link href="/urunler" className="btn">Ürünlere bakın</Link></div>; }
