import { Config, MATERIALS } from "./catalog";

export type Panel = { name: string; size: [number, number, number]; pos: [number, number, number];
  mat: "body" | "front" | "back"; move?: "drawer" | "left" | "right"; group?: string };

/** Ölçüler mm; orijin zeminin ortası. */
export function build(k: Config): Panel[] {
  const { w, h, d, t, lift } = k; const out: Panel[] = [];
  const add = (name: string, size: Panel["size"], pos: Panel["pos"], mat: Panel["mat"] = "body", extra: Partial<Panel> = {}) =>
    out.push({ name, size, pos: [pos[0], pos[1] + lift, pos[2]], mat, ...extra });
  if (k.type === "table") {
    add("Tabla", [w, t, d], [0, h - t / 2, 0]);
    for (const s of [-1, 1]) add("Yan ayak", [t, h - t, d - 100], [s * (w / 2 - 80), (h - t) / 2, 0]);
    add("Kuşak", [w - 160 - t, 120, t], [0, h - t - 60, 0]);
    return out;
  }
  const iw = w - 2 * t, cw = (iw - (k.cols - 1) * t) / k.cols, ih = h - 2 * t;
  for (const s of [-1, 1]) add("Yan panel", [t, h, d], [s * (w - t) / 2, h / 2, 0]);
  add("Alt tabla", [iw, t, d], [0, t / 2, 0]);
  add("Üst tabla", [iw, t, d], [0, h - t / 2, 0]);
  add("Arkalık", [iw, ih, 8], [0, h / 2, -d / 2 + 4], "back");
  const dh = k.drawers ? Math.min(200, ih / (k.drawers + (k.shelves || k.doors ? 1 : 0))) : 0;
  const base = t + dh * k.drawers, rest = h - t - base;
  for (let i = 0; i < k.cols; i++) {
    const x = -iw / 2 + cw / 2 + i * (cw + t);
    if (i) add("Dikme", [t, ih, d - 8], [x - (cw + t) / 2, h / 2, 4]);
    for (let j = 0; j < k.drawers; j++) {
      const y = t + dh * j + dh / 2, group = `c${i}-${j}`, m = { move: "drawer" as const, group };
      add("Çekmece ön", [cw - 4, dh - 4, t], [x, y, d / 2 - t / 2], "front", m);
      for (const s of [-1, 1]) add("Çekmece yan", [15, dh - 50, d - 70], [x + s * (cw / 2 - 20), y, 0], "body", m);
      add("Çekmece arka", [cw - 55, dh - 50, 15], [x, y, -d / 2 + 42], "body", m);
      add("Çekmece dip", [cw - 55, 8, d - 85], [x, y - (dh - 50) / 2 + 4, 7], "back", m);
    }
    if (rest < 60) continue;
    if (k.drawers) add("Sabit raf", [cw, t, d - 30], [x, base - t / 2, -5]);
    for (let s = 1; s <= k.shelves; s++) add("Raf", [cw, t, d - 40], [x, base + (rest * s) / (k.shelves + 1), -10]);
    if (k.doors) add("Kapak", [cw + t - 4, rest + t - 4, t], [x, base + (rest - t) / 2 + t / 2, d / 2 + t / 2], "front",
      { move: i % 2 ? "right" : "left", group: `k${i}` });
  }
  return out;
}

/** [bantlanacak uzun kenar, kısa kenar] sayısı */
export function bands(p: Panel): [number, number] {
  if (p.mat === "back") return [0, 0];
  if (p.mat === "front" || ["Tabla", "Yan ayak", "Kuşak"].includes(p.name)) return [2, 2];
  const [, w, l] = [...p.size].sort((a, b) => a - b);
  if (p.name.startsWith("Çekmece")) return [1, 0];
  const front = p.name === "Yan panel" || p.name === "Dikme" ? p.size[1] : p.size[0];
  return front === l || l === w ? [1, 0] : [0, 1];
}

export function hardware(k: Config, panels: Panel[]): [string, string][] {
  if (k.type === "table") return [["Konfirmat 7×50", "4 adet"], ["Metal L bağlantı ve vida", "8 adet"]];
  const n = (s: string) => panels.filter(p => p.name === s).length;
  const hinges = panels.filter(p => p.name === "Kapak").reduce((a, p) => a + (p.size[1] <= 900 ? 2 : p.size[1] <= 1600 ? 3 : 4), 0);
  return [["Konfirmat 7×50", `${12 + n("Dikme") * 6 + n("Sabit raf") * 4 + n("Çekmece ön") * 8} adet`],
    ["Raf pimi", `${n("Raf") * 4} adet`], ["Menteşe", `${hinges} adet`], ["Çekmece rayı", `${n("Çekmece ön")} takım`],
    ["Kulp", `${n("Kapak") + n("Çekmece ön")} adet`]];
}

export function report(k: Config, panels: Panel[]) {
  const rows = new Map<string, { name: string; l: number; w: number; t: number; qty: number; mat: string; long: number; short: number; ids: number[] }>();
  let material = 0, area = 0, edge = 0;
  for (const [index, p] of panels.entries()) {
    const [long, short] = bands(p);
    const [t, w, l] = [...p.size].sort((a, b) => a - b).map(Math.round);
    const key = p.mat === "front" ? k.front : k.body;
    const mat = p.mat === "back" ? "Arkalık levha" : MATERIALS[key].label;
    const a = (l * w) / 1e6; area += a;
    material += a * (p.mat === "back" ? 180 : MATERIALS[key].price);
    edge += (long * l + short * w) / 1000;
    const id = [p.name, l, w, t, mat, long, short].join();
    const r = rows.get(id) ?? { name: p.name, l, w, t, mat, long, short, qty: 0, ids: [] as number[] }; r.qty++; r.ids.push(index); rows.set(id, r);
  }
  const doors = panels.filter(p => p.name === "Kapak").length, drawers = panels.filter(p => p.name === "Çekmece ön").length;
  const cost = { Levha: material * 1.15, "Kenar bandı": edge * 18, Hırdavat: doors * 160 + drawers * 320 + 150, İşçilik: area * 350 };
  const total = Object.values(cost).reduce((a, b) => a + b, 0) * 1.25; // %25 kâr
  return { rows: [...rows.values()], area, edge, cost, total, sheets: Math.ceil((area * 1.15) / (2.8 * 2.1)) };
}
