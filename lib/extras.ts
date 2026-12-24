export type Kind = "raf" | "dikme" | "panel" | "kapak" | "camkapak" | "cekmece" | "aski" | "ayak" | "tezgah" | "ayna" | "led";
export type Extra = { id: string; kind: Kind; x: number; y: number; z: number; w: number; h: number; d: number; mat: string };
/** [etiket, genişlik, yükseklik, derinlik, malzeme] */
export const KINDS: Record<Kind, [string, number, number, number, string]> = {
  raf: ["Raf", 600, 18, 500, "beyaz"], dikme: ["Dikme", 18, 700, 500, "beyaz"], panel: ["Düz panel", 600, 700, 18, "mese"],
  kapak: ["Kapak", 450, 700, 18, "mese"], camkapak: ["Camlı kapak", 450, 700, 18, "antrasit"], cekmece: ["Çekmece", 500, 180, 450, "mese"],
  aski: ["Askı borusu", 600, 25, 25, "metal"], ayak: ["Ayak", 50, 100, 50, "metal"], tezgah: ["Tezgâh", 1200, 40, 620, "ceviz"],
  ayna: ["Ayna", 400, 900, 6, "ayna"], led: ["LED şerit", 600, 10, 15, "led"],
};
