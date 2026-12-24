import { Config, MATERIALS } from "./catalog";
import { DETAIL } from "./detail";
import { KINDS, READY, CYL, ROD } from "./extras";

export type Panel = { name: string; size: [number, number, number]; pos: [number, number, number];
  mat: string; extra?: string; ready?: boolean; color?: string; rot?: number; shape?: "cyl" | "rod" | "disc"; move?: "drawer" | "left" | "right"; group?: string };

/** Ölçüler mm; orijin zeminin ortası. */
export function build(k: Config): Panel[] {
  const list = [...carcass(k)];
  for (const x of k.extras ?? []) {
    const id = `e:${x.id}`, label = x.name || KINDS[x.kind][0], y = x.y + k.lift, mine: Panel[] = [];
    const p = (name: string, size: Panel["size"], pos: Panel["pos"], mat = x.mat, move?: Panel["move"], shape?: Panel["shape"]) =>
      mine.push({ name, size, pos, mat, move, shape, group: id });
    if (DETAIL[x.kind]) {
      for (const row of DETAIL[x.kind].split("|")) {
        const [dx, dy, dz, fw, fh, fd, mat, shape] = row.split(",");
        p(label, [+fw * x.w, +fh * x.h, +fd * x.d], [x.x + +dx * x.w, y + +dy * x.h, x.z + +dz * x.d], mat || x.mat, undefined, (shape || undefined) as Panel["shape"]);
      }
    } else if (x.kind === "modul") {
      for (const m of carcass({ ...k, type: "cabinet", w: x.w, h: x.h, d: x.d, t: 18, lift: 0, cols: Math.max(1, x.cols ?? 1), shelves: x.shelves ?? 1, drawers: x.drawers ?? 0, doors: x.doors ?? true }))
        mine.push({ ...m, mat: m.mat === "front" ? x.mat : m.mat, group: `${id}:${m.group ?? "g"}`, pos: [m.pos[0] + x.x, m.pos[1] + y - x.h / 2, m.pos[2] + x.z] });
    } else if (x.kind === "cekmece") {
      p("Çekmece ön", [x.w, x.h, 18], [x.x, y, x.z], x.mat, "drawer");
      for (const s of [-1, 1]) p("Çekmece yan", [15, x.h - 46, x.d], [x.x + s * (x.w / 2 - 25), y, x.z - x.d / 2 - 9]);
      p("Çekmece arka", [x.w - 65, x.h - 46, 15], [x.x, y, x.z - x.d]);
      p("Çekmece dip", [x.w - 65, 8, x.d], [x.x, y - x.h / 2 + 27, x.z - x.d / 2 - 9]);
    } else if (x.kind === "kapak" || x.kind === "camkapak") p("Kapak", [x.w, x.h, x.d], [x.x, y, x.z], x.mat, x.swing ?? "left");
    else p(label, [x.w, x.h, x.d], [x.x, y, x.z], x.mat, undefined, CYL.has(x.kind) ? "cyl" : ROD.has(x.kind) ? "rod" : undefined);
    const a = ((x.rot ?? 0) * Math.PI) / 180;
    for (const m of mine) {
      const dx = m.pos[0] - x.x, dz = m.pos[2] - x.z;
      list.push({ ...m, extra: x.id, ready: READY.has(x.kind), rot: x.rot, move: x.rot ? undefined : m.move, color: m.mat === x.mat ? x.color : undefined,
        pos: [x.x + dx * Math.cos(a) + dz * Math.sin(a), m.pos[1], x.z - dx * Math.sin(a) + dz * Math.cos(a)] });
    }
  }
  return dress(k, list);
}

/** Kapaklara cam/çerçeve ve ön yüzlere kulp ekler. */
function dress(k: Config, list: Panel[]) {
  const out: Panel[] = [];
  for (const p of list) {
    const door = p.name === "Kapak", drawer = p.name === "Çekmece ön";
    if (!door && !drawer) { out.push(p); continue; }
    const [w, h, t] = p.size, [x, y, z] = p.pos;
    const added = k.extras?.find(e => e.id === p.extra);
    const style = added?.kind === "camkapak" ? "cerceve" : k.style ?? "duz";
    if (door && style !== "duz" && w > 160 && h > 160) {
      const f = style === "cam" ? 25 : 65, part = (name: string, size: Panel["size"], pos: Panel["pos"], mat = p.mat) => out.push({ ...p, name, size, pos, mat });
      for (const s of [1, -1]) part("Çerçeve yatay", [w, f, t], [x, y + s * (h - f) / 2, z]);
      for (const s of [1, -1]) part("Çerçeve dikey", [f, h - 2 * f, t], [x + s * (w - f) / 2, y, z]);
      part("Kapak", [w - 2 * f, h - 2 * f, 4], [x, y, z], "cam");
    } else out.push(p);
    const type = added?.handle ?? k.handle ?? "bar";
    if (type === "yok") continue;
    const hx = door ? x + (p.move === "right" ? -1 : 1) * (w / 2 - 35) : x;
    const hy = door ? (y > 1400 ? y - h / 2 + 120 : y + Math.max(0, h / 2 - 120)) : y;
    const size: Panel["size"] = type === "dugme" ? [32, 32, 30] : type === "profil" ? [w - 10, 18, 20] : door ? [12, Math.min(160, h - 40), 25] : [Math.min(160, w - 40), 12, 25];
    out.push({ ...p, name: type === "dugme" ? "Düğme kulp" : "Kulp", size, mat: "metal",
      pos: [type === "profil" ? x : hx, type === "profil" ? y + h / 2 - 12 : hy, z + t / 2 + size[2] / 2] });
  }
  return out;
}

function carcass(k: Config): Panel[] {
  const { w, h, d, t, lift } = k; const out: Panel[] = [];
  const add = (name: string, size: Panel["size"], pos: Panel["pos"], mat: Panel["mat"] = "body", extra: Partial<Panel> = {}) =>
    out.push({ name, size, pos: [pos[0], pos[1] + lift, pos[2]], mat, ...extra });
  if (k.type === "free") return out;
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
  if (["back", "cam", "fume", "ayna", "metal", "pirinc", "mat_siyah", "led", "kumas"].includes(p.mat)) return [0, 0];
  if ((p.extra && !p.group?.includes(":g")) || p.mat === "front" || ["Tabla", "Yan ayak", "Kuşak"].includes(p.name)) return [2, 2];
  const [, w, l] = [...p.size].sort((a, b) => a - b);
  if (p.name.startsWith("Çekmece")) return [1, 0];
  const front = p.name === "Yan panel" || p.name === "Dikme" ? p.size[1] : p.size[0];
  return front === l || l === w ? [1, 0] : [0, 1];
}

export function hardware(k: Config, panels: Panel[]): [string, string][] {
  const handles = panels.filter(p => p.name.endsWith("ulp")).length;
  if (k.type === "table" && !k.extras?.length) return [["Konfirmat 7×50", "4 adet"], ["Metal L bağlantı ve vida", "8 adet"]];
  const n = (s: string) => panels.filter(p => p.name === s).length;
  const hinges = panels.filter(p => p.name === "Kapak").reduce((a, p) => a + (p.size[1] <= 900 ? 2 : p.size[1] <= 1600 ? 3 : 4), 0);
  return [["Konfirmat 7×50", `${12 + n("Dikme") * 6 + n("Sabit raf") * 4 + n("Çekmece ön") * 8} adet`],
    ["Raf pimi", `${n("Raf") * 4} adet`], ["Menteşe", `${hinges} adet`], ["Çekmece rayı", `${n("Çekmece ön")} takım`],
    ["Kulp", `${handles} adet`], ["Askı borusu", `${n("Askı borusu")} adet`], ["Ayak", `${n("Ayak")} adet`], ["LED şerit", `${n("LED şerit")} adet`]];
}

export function report(k: Config, panels: Panel[]) {
  const rows = new Map<string, { name: string; l: number; w: number; t: number; qty: number; mat: string; long: number; short: number; ids: number[] }>();
  let material = 0, area = 0, edge = 0;
  for (const [index, p] of panels.entries()) {
    const [long, short] = bands(p);
    if (p.ready || ["metal", "pirinc", "mat_siyah", "led"].includes(p.mat)) continue;
    const [t, w, l] = [...p.size].sort((a, b) => a - b).map(Math.round);
    const key = p.mat === "front" ? k.front : p.mat === "body" || p.mat === "back" ? k.body : p.mat;
    const mat = p.mat === "back" ? "Arkalık levha" : MATERIALS[key].label + (p.color ? ` (${p.color})` : "");
    const a = (l * w) / 1e6; area += a;
    material += a * (p.mat === "back" ? 180 : MATERIALS[key].price);
    edge += (long * l + short * w) / 1000;
    const id = [p.name, l, w, t, mat, long, short].join();
    const r = rows.get(id) ?? { name: p.name, l, w, t, mat, long, short, qty: 0, ids: [] as number[] }; r.qty++; r.ids.push(index); rows.set(id, r);
  }
  const doors = panels.filter(p => p.name === "Kapak").length, drawers = panels.filter(p => p.name === "Çekmece ön").length;
  const cost = { Levha: material * 1.15, "Kenar bandı": edge * 18, Hırdavat: doors * 160 + drawers * 320 + panels.filter(p => p.name.endsWith("ulp")).length * 60 + panels.filter(p => p.name === "LED şerit").length * 250 + 150, İşçilik: area * (k.labor ?? 350) };
  const total = Object.values(cost).reduce((a, b) => a + b, 0) * (1 + (k.margin ?? 25) / 100);
  return { rows: [...rows.values()], area, edge, cost, total, sheets: Math.ceil((area * 1.15) / (2.8 * 2.1)) };
}
