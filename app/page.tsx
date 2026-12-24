"use client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon as Icon } from "@fortawesome/react-fontawesome";
import { faFilePdf, faMoon, faSun, faTableCellsLarge, faBars, faSliders, faCamera, faDoorOpen, faFileCsv, faFloppyDisk, faTrash, faRightToBracket } from "@fortawesome/free-solid-svg-icons";
import { CATALOG, MATERIALS, Config } from "@/lib/catalog";
import { build, report } from "@/lib/engine";
import { supabase } from "@/lib/supabase";
import { downloadPdf } from "@/lib/pdf";
import { KINDS, GROUPS, Kind, Extra, snap } from "@/lib/extras";
import { Box, Options } from "@/components/ui";
import "@/lib/templates";
import "@/lib/rooms";
import Gallery from "@/components/Gallery";
import Inspector from "@/components/Inspector";
import type { Picker } from "@/components/Scene";

const Scene = dynamic(() => import("@/components/Scene"), { ssr: false });
const LIMITS = { w: [300, 4000], h: [300, 2800], d: [250, 1400], t: [16, 36], cols: [1, 8], shelves: [0, 8], drawers: [0, 5], lift: [0, 2000] } as const;
const LABELS = { w: "Genişlik (mm)", h: "Yükseklik (mm)", d: "Derinlik (mm)", t: "Levha kalınlığı (mm)", cols: "Bölme", shelves: "Raf", drawers: "Çekmece", lift: "Yerden yükseklik (mm)" };
const tl = (n: number) => n.toLocaleString("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });
type Saved = { id: string; name: string; config: Config };

export default function Page() {
  const [gallery, setGallery] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => { try { setDark(localStorage.getItem("tema") === "koyu"); } catch {} }, []);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  const theme = () => { setDark(!dark); try { localStorage.setItem("tema", dark ? "acik" : "koyu"); } catch {} };
  const [k, setK] = useState<Config>({ ...CATALOG.Mutfak[0], name: "Yeni tasarım", type: "free", w: 3000, h: 2400, d: 600, extras: [] });
  const [open, setOpen] = useState(false);
  const [explode, setExplode] = useState(0);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [email, setEmail] = useState("");
  const [user, setUser] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [showPrice, setShowPrice] = useState(true);
  const panels = useMemo(() => build(k), [k]);
  const r = useMemo(() => report(k, panels), [k, panels]);
  const set = (p: Partial<Config>) => setK(v => ({ ...v, ...p }));

  const picker = useRef<Picker | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const chosen = k.extras?.find(x => x.id === sel);
  const edit = (id: string, p: Partial<Extra>) => setK(v => ({ ...v, extras: v.extras?.map(x => x.id === id ? { ...x, ...p } : x) }));
  const [view, setView] = useState("serbest");
  const [depth, setDepth] = useState(false);
  const [left, setLeft] = useState(true);
  const [right, setRight] = useState(true);
  const [wall, setWall] = useState("");
  const [sizes, setSizes] = useState(false);
  const [query, setQuery] = useState("");
  function photo() {
    const a = document.createElement("a"); a.href = document.querySelector<HTMLCanvasElement>("section canvas")!.toDataURL("image/png"); a.download = `gokorman-${k.name}.png`; a.click();
  }
  const hist = useRef<Extra[][]>([]);
  const remember = () => { hist.current = [...hist.current.slice(-49), k.extras ?? []]; };
  const undo = () => { const last = hist.current.pop(); if (last) set({ extras: last }); };
  function put(...list: Extra[]) { remember(); setK(v => ({ ...v, extras: [...(v.extras ?? []), ...list] })); setSel(list[list.length - 1].id); setExplode(0); setOpen(false); }
  function drag(id: string, x: number, v: number, floor: boolean) {
    const me = k.extras?.find(e => e.id === id); if (!me) return;
    const others = (k.extras ?? []).filter(e => e.id !== id), side = k.type === "free" ? k.w / 2 : k.w / 2 - k.t;
    edit(id, {
      x: snap(x, me.w, [-side, 0, side, ...others.flatMap(o => [o.x - o.w / 2, o.x, o.x + o.w / 2])]),
      ...(floor ? { z: snap(v, me.d, [-k.d / 2, 0, k.d / 2, ...others.flatMap(o => [o.z - o.d / 2, o.z + o.d / 2])]) }
        : { y: snap(v, me.h, [-k.lift, k.h, ...others.flatMap(o => [o.y - o.h / 2, o.y + o.h / 2])]) }),
    });
  }
  function add(kind: Kind, at?: { x: number; y?: number; z?: number }) {
    const [, w, h, d, mat] = KINDS[kind];
    const onFace = KINDS[kind].length > 5;
    put({ id: crypto.randomUUID(), kind, w, h, d, mat, x: Math.round(at?.x ?? 0), y: Math.round(at?.y !== undefined ? at.y - k.lift : k.h / 2), z: at?.z !== undefined ? Math.round(at.z) : onFace ? k.d / 2 + 10 : 0 });
  }
  const blank = () => { setSel(null); setK({ ...CATALOG.Mutfak[0], name: "Özel tasarım", type: "free", w: 1600, h: 2000, d: 600, lift: 0, extras: [], customer: k.customer, due: k.due }); };

  async function load() {
    const { data, error } = await supabase!.from("projects").select("id,name,config").order("created_at", { ascending: false });
    if (error) setMsg("Projeler yüklenemedi: " + error.message); else setSaved(data as Saved[]);
  }
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_, s) => {
      setUser(s?.user.email ?? null);
      if (s) setTimeout(load, 0); else setSaved([]);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function login() {
    const { error } = await supabase!.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin } });
    setMsg(error ? error.message : "Giriş bağlantısı e-postanıza gönderildi.");
  }
  async function save() {
    const { error } = await supabase!.from("projects").insert({ name: k.name, config: k });
    setMsg(error ? "Kaydedilemedi: " + error.message : "Kaydedildi."); if (!error) load();
  }
  async function remove(id: string) {
    const { error } = await supabase!.from("projects").delete().eq("id", id);
    if (error) setMsg("Silinemedi: " + error.message); else load();
  }
  async function pdf() {
    const canvas = document.querySelector<HTMLCanvasElement>("section canvas");
    if (!canvas) return setMsg("3D görünüm henüz hazır değil.");
    try { await downloadPdf(k, panels, canvas.toDataURL("image/png"), showPrice); }
    catch { setMsg("PDF oluşturulamadı. Sayfayı yenileyip tekrar deneyin."); }
  }
  function csv() {
    const text = "\ufeffParça;Boy;En;Kalınlık;Adet;Malzeme\n" + r.rows.map(x => [x.name, x.l, x.w, x.t, x.qty, x.mat].join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = "kesim-listesi.csv"; a.click();
  }

  return (
    <main className="min-h-screen lg:flex">
      <nav className={left ? "p-3 space-y-2 lg:w-60 lg:shrink-0 lg:h-screen lg:overflow-auto" : "hidden"}>
        <h1 className="text-2xl font-bold"><img src="/icon.svg" alt="" className="inline w-9 h-9 mr-2" />Gökorman</h1>
        <button className="btn w-full bg-kalem" onClick={() => setGallery(true)}><Icon icon={faTableCellsLarge} /> Şablon galerisi</button>
        <button className="btn w-full bg-cam text-white hover:bg-ceviz" onClick={blank}>Sıfırdan boş tasarım</button>
        <input className="field" placeholder="Parça ara" value={query} onChange={e => setQuery(e.target.value)} />
        <p className="text-xs">Parçayı sahneye sürükleyin ya da dokunun.</p>
        {Object.entries(GROUPS).map(([title, ids], g) => <Box key={title + !!query} title={title} open={!!query || g === 0}>
          <div className="grid grid-cols-2 gap-1">
            {(ids.split(" ") as Kind[]).filter(n => KINDS[n][0].toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr"))).map(n =>
              <button key={n} draggable className="btn cursor-grab" onDragStart={e => e.dataTransfer.setData("kind", n)} onClick={() => add(n)}>{KINDS[n][0]}</button>)}
          </div></Box>)}
        <Box title="Projelerim">
        {supabase ? (user ? <>
          <p className="text-sm break-all">{user}</p>
          <button className="btn w-full" onClick={save}><Icon icon={faFloppyDisk} /> Tasarımı kaydet</button>
          {saved.map(s => <div key={s.id} className="flex gap-1">
            <button className="btn flex-1 text-left" onClick={() => setK(s.config)}>{s.config.customer || "Müşterisiz"}: {s.name} {s.config.due}</button>
            <button className="btn" aria-label="Sil" onClick={() => remove(s.id)}><Icon icon={faTrash} /></button>
          </div>)}
          <button className="btn" onClick={() => supabase!.auth.signOut()}>Çıkış yap</button>
        </> : <>
          <input className="field" type="email" placeholder="E-posta" value={email} onChange={e => setEmail(e.target.value)} />
          <button className="btn w-full" onClick={login}><Icon icon={faRightToBracket} /> Giriş bağlantısı gönder</button>
        </>) : <p className="text-sm">Kaydetmek için .env.local dosyasına Supabase bilgilerini ekleyin.</p>}
        </Box>
        <p role="status" className="text-sm">{msg}</p>
      </nav>

      <section className="flex-1 min-w-0 flex flex-col h-[70vh] lg:h-screen border-x border-ceviz/20">
        <div className="relative flex-1 min-h-0 touch-none" onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const n = e.dataTransfer.getData("kind") as Kind; if (KINDS[n]) add(n, picker.current?.(e.clientX, e.clientY)); }}>
          {k.type === "free" && !k.extras?.length && <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-4">
            <div className="panel pointer-events-auto max-w-sm space-y-3 rounded-lg border border-ceviz/30 p-5 text-center">
              <h2 className="text-xl font-bold">Tasarımınız boş</h2>
              <p className="text-sm">Hazır bir oda ya da mobilya seçin, veya soldaki parçaları sahneye sürükleyin.</p>
              <button className="btn active" onClick={() => setGallery(true)}>Şablon seç</button>
            </div></div>}
          <Scene dark={dark} panels={panels} k={k} open={open} explode={explode} picker={picker} selected={sel} view={view} depth={depth} wall={wall} sizes={sizes} onClear={() => setSel(null)} onSelect={id => { remember(); setSel(id); }} onMove={drag} /></div>
        <div className="flex flex-wrap gap-2 items-center p-3">
          <button className="btn" aria-pressed={left} onClick={() => setLeft(!left)}><Icon icon={faBars} /> Sol menü</button>
          <button className="btn" onClick={theme}><Icon icon={dark ? faSun : faMoon} /> {dark ? "Açık tema" : "Koyu tema"}</button>
          <button className="btn" onClick={() => { if (k.extras?.length) remember(); setSel(null); set({ extras: [], type: "free", name: "Yeni tasarım" }); }}>Temizle</button>
          <button className="btn" aria-pressed={right} onClick={() => setRight(!right)}><Icon icon={faSliders} /> Sağ menü</button>
          <button className="btn" onClick={() => setOpen(!open)}><Icon icon={faDoorOpen} /> {open ? "Kapat" : "Aç"}</button>
          <select className="btn" aria-label="Görünüm" value={view} onChange={e => setView(e.target.value)}><option value="serbest">Serbest görünüm</option><option value="on">Önden görünüm</option><option value="ust">Üstten görünüm</option></select>
          <button className={`btn ${depth ? "bg-kalem" : ""}`} aria-pressed={depth} onClick={() => setDepth(!depth)}>İleri-geri sürükle</button>
          <button className="btn" onClick={undo}>Geri al</button>
          <label className="flex-1 text-sm">Parçalara ayır
            <input className="w-full accent-cam" type="range" min={0} max={0.6} step={0.05} value={explode} onChange={e => setExplode(+e.target.value)} /></label>
        </div>
      </section>

      <aside className={right ? "p-3 space-y-2 lg:w-80 lg:shrink-0 lg:h-screen lg:overflow-auto" : "hidden"}>
        <h2 className="text-lg font-bold">{k.name}</h2>
        <Box title="Müşteri ve teslim"><label className="block text-sm">Müşteri<input className="field" value={k.customer ?? ""} onChange={e => set({ customer: e.target.value })} /></label>
        <label className="block text-sm">Teslim tarihi<input className="field" type="date" value={k.due ?? ""} onChange={e => set({ due: e.target.value })} /></label>
        </Box>
        {chosen && <Inspector key={chosen.id} k={k} x={chosen} copy={list => put(...list)} edit={v => { remember(); edit(chosen.id, v); }}
          remove={() => { remember(); set({ extras: k.extras?.filter(e => e.id !== chosen.id) }); setSel(null); }} />}
        <Box title="Kapak ve kulp"><label className="block text-sm">Kulp<select className="field" value={k.handle ?? "bar"} onChange={e => set({ handle: e.target.value as Config["handle"] })}>
          <option value="bar">Çubuk kulp</option><option value="dugme">Düğme kulp</option><option value="profil">Boy profil kulp</option><option value="yok">Kulpsuz</option></select></label>
        <label className="block text-sm">Kapak modeli<select className="field" value={k.style ?? "duz"} onChange={e => set({ style: e.target.value as Config["style"] })}>
          <option value="duz">Düz</option><option value="cerceve">Geniş çerçeveli cam</option><option value="cam">İnce çerçeveli cam</option></select></label>
        </Box><Box title="Ölçüler" open>
        {(Object.keys(LIMITS) as (keyof typeof LIMITS)[]).filter(f => k.type === "cabinet" || ["w", "h", "d", ...(k.type === "table" ? ["t"] : [])].includes(f)).map(f =>
          <label key={f} className="block text-sm">{LABELS[f]}: <b>{k[f]}</b>
            <input className="w-full accent-cam" type="range" min={LIMITS[f][0]} max={LIMITS[f][1]} step={LIMITS[f][1] > 40 ? 10 : 1} value={k[f]} onChange={e => set({ [f]: +e.target.value })} /></label>)}
        {k.type === "cabinet" && <label className="flex gap-2 text-sm"><input type="checkbox" checked={k.doors} onChange={e => set({ doors: e.target.checked })} />Kapaklı</label>}
        </Box><Box title="Malzemeler" open>
        {(["body", "front"] as const).filter(f => f === "body" || k.type === "cabinet").map(f =>
          <label key={f} className="block text-sm">{f === "body" ? "Gövde" : "Ön yüz"}
            <select className="field" value={k[f]} onChange={e => set({ [f]: e.target.value })}>
              <Options />
            </select></label>)}
        </Box>
        <Box title="Oda ve görünüm">
          <label className="flex gap-2 items-center text-sm">Duvar rengi<input type="color" value={wall || "#dfe5df"} onChange={e => setWall(e.target.value)} /><button className="btn" onClick={() => setWall("")}>Duvarsız</button></label>
          <label className="flex gap-2 text-sm"><input type="checkbox" checked={sizes} onChange={e => setSizes(e.target.checked)} />Ölçüleri sahnede göster</label>
          <button className="btn" onClick={photo}><Icon icon={faCamera} /> Görseli indir</button>
        </Box>
        {k.w / k.cols > 900 && k.type === "cabinet" && <p className="text-sm bg-kalem/40 p-2 rounded">Bölme 900 mm’den geniş: raf sarkabilir. Bölme sayısını artırın.</p>}

        <Box title="Fiyat ve çıktılar" open>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <label>Kâr (%)<input className="field" type="number" min={0} value={k.margin ?? 25} onChange={e => set({ margin: Math.max(0, +e.target.value) })} /></label>
          <label>İşçilik (TL/m²)<input className="field" type="number" min={0} value={k.labor ?? 350} onChange={e => set({ labor: Math.max(0, +e.target.value) })} /></label>
        </div>
        <h2 className="text-lg font-bold">Tahmini satış fiyatı: {tl(r.total)}</h2>
        <ul className="text-sm">{Object.entries(r.cost).map(([n, v]) => <li key={n} className="flex justify-between"><span>{n}</span><span>{tl(v)}</span></li>)}</ul>
        <p className="text-sm">Yaklaşık {r.sheets} plaka (2800×2100), {r.area.toFixed(1)} m², {r.edge.toFixed(1)} m kenar bandı.</p>
        <label className="flex gap-2 text-sm"><input type="checkbox" checked={showPrice} onChange={e => setShowPrice(e.target.checked)} />PDF’te fiyat görünsün</label>
        <button className="btn w-full bg-kalem" onClick={pdf}><Icon icon={faFilePdf} /> PDF şablonunu indir</button>
        <p role="status" className="text-sm">{msg}</p>
        <button className="btn" onClick={csv}><Icon icon={faFileCsv} /> Kesim listesini indir</button>
        </Box><Box title="Kesim listesi">
        <table className="w-full text-xs text-left">
          <thead><tr><th>Parça</th><th>Ölçü (mm)</th><th>Adet</th></tr></thead>
          <tbody>{r.rows.map((x, i) => <tr key={i} className="border-t border-ceviz/20"><td>{x.name}</td><td>{x.l}×{x.w}×{x.t}</td><td>{x.qty}</td></tr>)}</tbody>
        </table>
        </Box>
      </aside>
    {gallery && <Gallery close={() => setGallery(false)} pick={x => { hist.current = []; setK({ ...x, customer: k.customer, due: k.due }); setSel(null); setOpen(false); setExplode(0); setGallery(false); }} />}
    </main>
  );
}
