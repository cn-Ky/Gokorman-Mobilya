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
  lavabo: ["Lavabo", 500, 140, 400, "beyaz"], ocak: ["Ocak", 580, 12, 500, "antrasit"], firin: ["Fırın", 595, 595, 550, "siyah"],
  buzdolabi: ["Buzdolabı", 700, 1850, 650, "metal"], bulasik: ["Bulaşık makinesi", 598, 815, 570, "metal"], camasir: ["Çamaşır makinesi", 600, 850, 550, "beyaz"],
  davlumbaz: ["Davlumbaz", 600, 350, 450, "metal"], mikrodalga: ["Mikrodalga", 500, 300, 380, "siyah"], batarya: ["Batarya", 40, 300, 40, "metal"], tv: ["Televizyon", 1250, 720, 40, "siyah", true],
  cita: ["Çıta / lata", 600, 30, 20, "mese"], supurgelik: ["Süpürgelik", 1200, 80, 16, "beyaz"], korniz: ["Taç / korniş", 1200, 70, 60, "beyaz"],
  sepet: ["Tel sepet", 500, 150, 450, "metal"], kanca: ["Askı kancası", 25, 60, 50, "pirinc", true], minder: ["Minder", 800, 120, 550, "kumas"],
  yatak: ["Yatak", 1600, 250, 2000, "kumas"], baslik: ["Yatak başlığı", 1700, 700, 80, "kumas"], saksi: ["Dekor silindir", 180, 250, 180, "pudra"],
} satisfies Record<string, Def>;
export const GROUPS: Record<string, string> = {
  "Gövde parçaları": "modul raf camraf dikme tabla panel arkalik baza cita supurgelik korniz",
  "Kapak ve çekmece": "kapak camkapak cekmece",
  "Ayak ve aksesuar": "ayak silindir yuvarlak aski sepet kanca ayna led",
  "Beyaz eşya ve tesisat": "lavabo batarya ocak firin mikrodalga davlumbaz buzdolabi bulasik camasir tv",
  "Döşeme ve dekor": "minder yatak baslik saksi",
};
/** Satın alınan hazır ürünler: kesim listesine ve levha fiyatına girmez. */
export const READY = new Set("lavabo batarya ocak firin mikrodalga davlumbaz buzdolabi bulasik camasir tv sepet kanca yatak saksi".split(" "));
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
