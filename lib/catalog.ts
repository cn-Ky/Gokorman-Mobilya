export type Config = { name: string; type: "cabinet" | "table" | "free"; handle?: "yok" | "bar" | "dugme" | "profil"; style?: "duz" | "cam" | "cerceve"; extras?: import("./extras").Extra[]; w: number; h: number; d: number; t: number;
  cols: number; shelves: number; drawers: number; doors: boolean; lift: number; body: string; front: string; customer?: string; due?: string };

export const MATERIALS: Record<string, { label: string; color: string; price: number }> = {
  beyaz: { label: "Beyaz MDFlam", color: "#eeeeea", price: 420 },
  antrasit: { label: "Antrasit MDFlam", color: "#44484b", price: 480 },
  mese: { label: "Meşe kaplama", color: "#c29a6b", price: 950 },
  ceviz: { label: "Ceviz kaplama", color: "#6b4630", price: 1250 },
  yesil: { label: "Lake yeşil", color: "#4f7263", price: 1400 },
  cam: { label: "Temperli cam 4 mm", color: "#a9d4dc", price: 900 },
  ayna: { label: "Ayna", color: "#cfd8dc", price: 750 },
  metal: { label: "Metal", color: "#9aa0a6", price: 0 },
  led: { label: "LED", color: "#ffe9a8", price: 0 },
}; // price: TL/m², örnek değerler; kendi tedarikçi fiyatlarınızı girin

const c = (name: string, w: number, h: number, d: number, o: Partial<Config> = {}): Config =>
  ({ name, type: "cabinet", w, h, d, t: 18, cols: 2, shelves: 1, drawers: 0, doors: true, lift: 0, body: "beyaz", front: "mese", ...o });
const table = (name: string, w: number, h: number, d: number) => c(name, w, h, d, { type: "table", t: 30, body: "mese" });

export const CATALOG: Record<string, Config[]> = {
  Mutfak: [c("Alt dolap", 1200, 870, 580, { drawers: 1 }), c("Üst dolap", 1200, 720, 340, { lift: 1450 }), c("Kiler dolabı", 600, 2200, 580, { cols: 1, shelves: 5 })],
  Banyo: [c("Lavabo dolabı", 800, 550, 460, { lift: 300, shelves: 0, drawers: 2, front: "yesil" }), c("Boy dolabı", 400, 1600, 350, { cols: 1, shelves: 4 })],
  Salon: [c("TV ünitesi", 2000, 500, 420, { cols: 4, drawers: 1, front: "ceviz" }), c("Kitaplık", 1600, 2100, 320, { cols: 3, shelves: 5, doors: false, body: "mese" }), table("Orta sehpa", 1100, 420, 600)],
  "Oturma ve yatak odası": [c("Gardırop", 2400, 2400, 600, { cols: 4, shelves: 3, drawers: 2 }), c("Komodin", 500, 550, 420, { cols: 1, drawers: 2, shelves: 0 })],
  "Ofis ve şirket": [table("Çalışma masası", 1600, 750, 800), table("Toplantı masası", 3000, 750, 1200), c("Dosya dolabı", 900, 1800, 420, { shelves: 4, front: "antrasit" })],
  "Ortak alan ve ticari": [c("Personel dolabı", 1600, 1800, 500, { cols: 4, front: "antrasit" }), c("Mağaza rafı", 1800, 2000, 450, { cols: 3, shelves: 4, doors: false }), c("Resepsiyon arkası", 2400, 1100, 450, { cols: 4, front: "ceviz" })],
};
