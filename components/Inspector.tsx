"use client";
import { useEffect, useState } from "react";
import { FontAwesomeIcon as Icon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faArrowRight, faArrowUp, faArrowDown, faCopy, faTrash, faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { Config, MATERIALS } from "@/lib/catalog";
import { Options } from "./ui";
import { Extra, KINDS } from "@/lib/extras";

type Props = { k: Config; x: Extra; edit: (p: Partial<Extra>) => void; copy: (list: Extra[]) => void; remove: () => void };

export default function Inspector({ k, x, edit, copy, remove }: Props) {
  const [step, setStep] = useState(10);
  const [count, setCount] = useState(2);
  const [gap, setGap] = useState(300);
  const [dir, setDir] = useState<"x" | "y">("y");
  const move = (dx: number, dy: number, dz = 0) => edit({ x: x.x + dx, y: x.y + dy, z: x.z + dz });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,select")) return;
      const s = e.shiftKey ? step * 10 : step;
      const act: Record<string, () => void> = {
        ArrowLeft: () => move(-s, 0), ArrowRight: () => move(s, 0), ArrowUp: () => move(0, s), ArrowDown: () => move(0, -s),
        PageUp: () => move(0, 0, -s), PageDown: () => move(0, 0, s), w: () => move(0, 0, -s), s: () => move(0, 0, s), Delete: remove,
      };
      if (act[e.key]) { e.preventDefault(); act[e.key](); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const num = (f: "w" | "h" | "d" | "x" | "y" | "z" | "cols" | "shelves" | "drawers", label: string, fallback = 0, min = -5000) =>
    <label key={f}>{label}<input className="field" type="number" step={["cols", "shelves", "drawers"].includes(f) ? 1 : step} value={x[f] ?? fallback}
      onChange={e => edit({ [f]: Math.min(5000, Math.max(min, +e.target.value)) })} /></label>;
  const nudge = (icon: typeof faCopy, label: string, fn: () => void) => <button className="btn" aria-label={label} title={label} onClick={fn}><Icon icon={icon} /></button>;

  return (
    <fieldset className="border-2 border-kalem rounded p-2 space-y-2 text-sm">
      <legend className="font-bold">Seçili: {KINDS[x.kind][0]}</legend>
      <label className="block">Parça adı<input className="field" value={x.name ?? ""} placeholder={KINDS[x.kind][0]} onChange={e => edit({ name: e.target.value })} /></label>
      <div className="grid grid-cols-3 gap-1">{num("w", "En", 0, 4)}{num("h", "Boy", 0, 4)}{num("d", "Derinlik", 0, 4)}{num("x", "Sağ/sol")}{num("y", "Yükseklik")}{num("z", "Ön/arka")}</div>
      <div className="flex gap-1 flex-wrap items-center">
        {nudge(faArrowLeft, "Sola", () => move(-step, 0))}{nudge(faArrowRight, "Sağa", () => move(step, 0))}
        {nudge(faArrowUp, "Yukarı", () => move(0, step))}{nudge(faArrowDown, "Aşağı", () => move(0, -step))}
        <button className="btn" onClick={() => move(0, 0, step)}>İleri</button><button className="btn" onClick={() => move(0, 0, -step)}>Geri</button>
        <button className="btn" onClick={() => edit({ z: k.d / 2 - x.d / 2 })}>Öne yasla</button><button className="btn" onClick={() => edit({ z: -k.d / 2 + x.d / 2 })}>Arkaya yasla</button>
        <select className="border rounded p-2" aria-label="Adım" value={step} onChange={e => setStep(+e.target.value)}>{[1, 5, 10, 50, 100].map(n => <option key={n} value={n}>{n} mm</option>)}</select>
      </div>
      <div className="grid grid-cols-3 gap-1">
        <button className="btn" onClick={() => edit({ x: -k.w / 2 + x.w / 2 })}>Sola yasla</button>
        <button className="btn" onClick={() => edit({ x: 0 })}>Ortala</button>
        <button className="btn" onClick={() => edit({ x: k.w / 2 - x.w / 2 })}>Sağa yasla</button>
        <button className="btn" onClick={() => edit({ y: x.h / 2 - k.lift })}>Zemine</button>
        <button className="btn" onClick={() => edit({ y: k.h - x.h / 2 })}>Üste</button>
        <button className="btn" onClick={() => edit({ rot: ((x.rot ?? 0) + 90) % 360 })}><Icon icon={faRotateRight} /> {x.rot ?? 0}°</button>
      </div>
      <label className="block">Malzeme<select className="field" value={x.mat} onChange={e => edit({ mat: e.target.value, color: undefined })}>
        
        <Options /></select></label>
      <label className="flex gap-2 items-center">Özel renk<input type="color" value={x.color ?? MATERIALS[x.mat].color} onChange={e => edit({ color: e.target.value })} /></label>
      {x.kind === "modul" && <><div className="grid grid-cols-3 gap-1">{num("cols", "Bölme", 1, 1)}{num("shelves", "Raf", 1, 0)}{num("drawers", "Çekmece", 0, 0)}</div>
        <label className="flex gap-2"><input type="checkbox" checked={x.doors ?? true} onChange={e => edit({ doors: e.target.checked })} />Kapaklı</label></>}
      {["modul", "kapak", "camkapak", "cekmece"].includes(x.kind) && <label className="block">Kulp<select className="field" value={x.handle ?? k.handle ?? "bar"} onChange={e => edit({ handle: e.target.value as Extra["handle"] })}>
        <option value="bar">Çubuk</option><option value="dugme">Düğme</option><option value="profil">Boy profil</option><option value="yok">Kulpsuz</option></select></label>}
      {["kapak", "camkapak"].includes(x.kind) && <label className="block">Açılış yönü<select className="field" value={x.swing ?? "left"} onChange={e => edit({ swing: e.target.value as Extra["swing"] })}>
        <option value="left">Soldan menteşeli</option><option value="right">Sağdan menteşeli</option></select></label>}
      <div className="grid grid-cols-3 gap-1 items-end">
        <label>Kopya sayısı<input className="field" type="number" min={1} max={20} value={count} onChange={e => setCount(Math.min(20, Math.max(1, +e.target.value)))} /></label>
        <label>Aralık<input className="field" type="number" value={gap} onChange={e => setGap(+e.target.value)} /></label>
        <label>Yön<select className="field" value={dir} onChange={e => setDir(e.target.value as "x" | "y")}><option value="y">Yukarı</option><option value="x">Sağa</option></select></label>
      </div>
      <button className="btn" onClick={() => copy(Array.from({ length: count }, (_, i) => ({ ...x, id: crypto.randomUUID(), [dir]: x[dir] + gap * (i + 1) })))}><Icon icon={faCopy} /> Çoğalt</button>{" "}
      <button className="btn" onClick={remove}><Icon icon={faTrash} /> Sil</button>
    </fieldset>
  );
}
