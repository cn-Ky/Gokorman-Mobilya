export const metadata = { title: "Marka kimliği" };
export default function Page() {
  return <div className="wrap"><h1 className="text-4xl mb-4">Gökorman Mobilya marka kimliği</h1>
    <div className="bg-ink p-10 mb-8"><img src="/logo.png" alt="Gökorman Mobilya logosu" className="w-full max-w-xl" /></div>
    {[["Slogan", "Evinizin ölçüsünde."], ["Vaat", "Ölçüden montaja tek muhatap, yazılı teklif, seçtiğiniz malzeme."], ["Ses tonu", "Sade, net ve sıcak. Abartı yok; ölçü, malzeme ve süre açıkça söylenir."], ["Yazı tipleri", "Başlıklarda Jost, metinlerde Source Sans 3."]].map(([k, v]) => <p key={k} className="mb-2"><strong>{k}:</strong> {v}</p>)}
    <div className="grid grid-cols-2 sm:grid-cols-4 mt-6">{[["Gece", "#1b1b1b", "#fff"], ["Bronz", "#c2a083", "#1b1b1b"], ["Fildişi", "#f1ebe2", "#1b1b1b"], ["Ceviz", "#5c4433", "#fff"]].map(([n, c, t]) => <div key={n} className="h-32 p-3" style={{ background: c, color: t }}>{n}<br />{c}</div>)}</div></div>;
}
