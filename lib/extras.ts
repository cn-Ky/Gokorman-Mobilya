export type Extra = { id: string; kind: Kind; x: number; y: number; z: number; w: number; h: number; d: number; mat: string;
  name?: string; color?: string; rot?: number; handle?: "yok" | "bar" | "dugme" | "profil"; swing?: "left" | "right";
  cols?: number; shelves?: number; drawers?: number; doors?: boolean };
type Def = [label: string, w: number, h: number, d: number, mat: string, front?: boolean];
export const KINDS = {
  modul: ["Dolap modülü", 600, 720, 560, "mese"], raf: ["Raf", 600, 18, 500, "beyaz"], camraf: ["Cam raf", 600, 8, 300, "cam"],
  dikme: ["Dikme / yan", 18, 700, 500, "beyaz"], tabla: ["Alt / üst tabla", 800, 18, 560, "beyaz"], panel: ["Düz panel", 600, 700, 18, "mese"],
  arkalik: ["Arkalık", 800, 700, 8, "beyaz"], baza: ["Baza", 800, 100, 18, "antrasit"], tezgah: ["Tezgâh", 1200, 40, 620, "ceviz"],
  kapak: ["Kapak", 450, 700, 18, "mese", true], camkapak: ["Camlı kapak", 450, 700, 18, "antrasit", true], cekmece: ["Çekmece", 500, 180, 450, "mese", true],
  ayak: ["Kare ayak", 50, 100, 50, "metal"], silindir: ["Yuvarlak ayak", 60, 700, 60, "metal"], yuvarlak: ["Yuvarlak tabla", 900, 30, 900, "mese"],
  aski: ["Askı borusu", 600, 25, 25, "metal"], ayna: ["Ayna", 400, 900, 6, "ayna", true], led: ["LED şerit", 600, 10, 15, "led", true],
  lavabo: ["Lavabo", 500, 140, 400, "beyaz"], ocak: ["Ocak", 580, 12, 500, "antrasit"], firin: ["Fırın", 595, 595, 550, "antrasit"],
} satisfies Record<string, Def>;
export type Kind = keyof typeof KINDS;

/** Sürüklerken kenar ve merkezleri komşulara yapıştırır (25 mm). */
export function snap(v: number, size: number, targets: number[]) {
  let best = Math.round(v / 10) * 10, dist = 25;
  for (const t of targets) for (const o of [-size / 2, 0, size / 2]) {
    const diff = Math.abs(v + o - t);
    if (diff < dist) { dist = diff; best = t - o; }
  }
  return best;
}
