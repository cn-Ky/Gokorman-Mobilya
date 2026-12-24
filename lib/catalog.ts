export type Config = { name: string; type: "cabinet" | "table" | "free"; handle?: "yok" | "bar" | "dugme" | "profil"; style?: "duz" | "cam" | "cerceve"; extras?: import("./extras").Extra[]; w: number; h: number; d: number; t: number;
  cols: number; shelves: number; drawers: number; doors: boolean; lift: number; body: string; front: string; margin?: number; labor?: number; customer?: string; due?: string };

const M: Record<string, { label: string; color: string; price: number; group: string; wood?: boolean }> = {};
// "kod|ad|renk|TL/m²" (örnek fiyatlar)
const group = (g: string, wood: boolean, list: string) => list.split(";").forEach(s => { const [id, label, color, price] = s.split("|"); M[id] = { label, color, price: +price, group: g, wood }; });
group("Düz renk MDFlam", false, "beyaz|Beyaz|#eeeeea|420;antrasit|Antrasit|#44484b|480;siyah|Siyah|#222224|480;gri|Açık gri|#b9bbb8|460;kasmir|Kaşmir|#cbbfae|490;krem|Krem|#eadfc4|460");
group("Lake", false, "yesil|Adaçayı yeşili|#4f7263|1400;lacivert|Lacivert|#24344d|1400;bordo|Bordo|#6e2b31|1400;hardal|Hardal|#c59a2c|1400;pudra|Pudra|#d9b4ab|1400;petrol|Petrol mavisi|#1f5d68|1400;parlak|Parlak beyaz|#fafafa|1550");
group("Ahşap kaplama", true, "mese|Meşe|#c29a6b|950;ceviz|Ceviz|#6b4630|1250;kayin|Kayın|#d3a57a|850;cam_agaci|Çam|#d9b77e|600;disbudak|Dişbudak|#cdb491|1000;kiraz|Kiraz|#9c5a3c|1150;venge|Venge|#3b2a22|1200;tik|Tik|#9a6b3f|1600");
group("Tezgâh ve yüzey", false, "mermer|Mermer görünüm|#e4e2df|2200;granit|Siyah granit|#35363a|2600;kuvars|Kuvars gri|#a8a6a1|2400;beton|Beton görünüm|#8d8d89|900");
group("Cam, metal ve diğer", false, "cam|Temperli cam|#a9d4dc|900;fume|Füme cam|#5b6266|1100;ayna|Ayna|#cfd8dc|750;metal|Krom|#aeb4ba|0;pirinc|Pirinç|#b59454|0;mat_siyah|Mat siyah metal|#2a2a2a|0;led|LED|#ffe9a8|0;inoks|İnoks|#c3c8cc|0;ekran|Siyah cam|#0d1114|0;seramik|Seramik|#f7f7f5|0;kumas|Kumaş|#7d8792|700");
export const MATERIALS = M;

const c = (name: string, w: number, h: number, d: number, o: Partial<Config> = {}): Config =>
  ({ name, type: "cabinet", w, h, d, t: 18, cols: 2, shelves: 1, drawers: 0, doors: true, lift: 0, body: "beyaz", front: "mese", ...o });
const table = (name: string, w: number, h: number, d: number) => c(name, w, h, d, { type: "table", t: 30, body: "mese" });

export const CATALOG: Record<string, Config[]> = {
  Mutfak: [c("Alt dolap", 1200, 870, 580, { drawers: 1 }), c("Üst dolap", 1200, 720, 340, { lift: 1450 }), c("Kiler dolabı", 600, 2200, 580, { cols: 1, shelves: 5 })],
  Banyo: [c("Lavabo dolabı", 800, 550, 460, { lift: 300, shelves: 0, drawers: 2, front: "yesil" }), c("Boy dolabı", 400, 1600, 350, { cols: 1, shelves: 4 })],
  Salon: [c("TV ünitesi", 2000, 500, 420, { cols: 4, drawers: 1, front: "ceviz" }), c("Kitaplık", 1600, 2100, 320, { cols: 3, shelves: 5, doors: false, body: "mese" }), table("Orta sehpa", 1100, 420, 600)],
  "Oturma ve yatak odası": [c("Gardırop", 2400, 2400, 600, { cols: 4, shelves: 3, drawers: 2 }), c("Komodin", 500, 550, 420, { cols: 1, drawers: 2, shelves: 0 })],
  "Antre ve çocuk odası": [c("Ayakkabılık", 1200, 1000, 350, { cols: 2, shelves: 3, front: "kasmir" }), c("Portmanto", 1000, 2100, 400, { cols: 2, shelves: 4, drawers: 1 }), table("Çocuk çalışma masası", 1100, 650, 600)],
  "Ofis ve şirket": [table("Çalışma masası", 1600, 750, 800), table("Toplantı masası", 3000, 750, 1200), c("Dosya dolabı", 900, 1800, 420, { shelves: 4, front: "antrasit" })],
  "Ortak alan ve ticari": [c("Personel dolabı", 1600, 1800, 500, { cols: 4, front: "antrasit" }), c("Mağaza rafı", 1800, 2000, 450, { cols: 3, shelves: 4, doors: false }), c("Resepsiyon arkası", 2400, 1100, 450, { cols: 4, front: "ceviz" })],
};
