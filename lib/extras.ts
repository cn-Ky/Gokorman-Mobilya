export type Extra = { id: string; kind: Kind; x: number; y: number; z: number; w: number; h: number; d: number; mat: string;
  name?: string; color?: string; rot?: number; handle?: "yok" | "bar" | "dugme" | "profil"; swing?: "left" | "right";
  cols?: number; shelves?: number; drawers?: number; doors?: boolean };
type Def = [label: string, w: number, h: number, d: number, mat: string, front?: boolean];
export const KINDS: Record<string, Def> = {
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
};
export const GROUPS: Record<string, string> = {
  "Gövde parçaları": "modul raf camraf dikme tabla panel arkalik baza cita supurgelik korniz",
  "Kapak ve çekmece": "kapak camkapak cekmece",
  "Ayak ve aksesuar": "ayak silindir yuvarlak aski sepet kanca ayna led",
  "Beyaz eşya ve tesisat": "lavabo batarya ocak firin mikrodalga davlumbaz buzdolabi bulasik camasir tv",
  "Döşeme ve dekor": "minder yatak baslik saksi",
};
/** Satın alınan hazır ürünler: kesim listesine ve levha fiyatına girmez. */
export const READY = new Set("lavabo batarya ocak firin mikrodalga davlumbaz buzdolabi bulasik camasir tv sepet kanca yatak saksi".split(" "));
export type Kind = string;
// kod,ad,en,boy,derinlik,malzeme
const more = (group: string, list: string, ready = false) => list.split(";").forEach(row => {
  const [id, label, w, h, d, mat] = row.split(",");
  KINDS[id] = [label, +w, +h, +d, mat]; GROUPS[group] = `${GROUPS[group] ?? ""} ${id}`.trim(); if (ready) READY.add(id);
});
more("Profil ve ahşap", "kayit,Kayıt / kuşak,800,80,18,mese;lambri,Lambri paneli,120,2400,12,cam_agaci;kiris,Ahşap kiriş,2000,120,80,cam_agaci;kolon,Kare kolon,100,2400,100,mese;kuser,Kör parça / dolgu,80,720,18,beyaz;yanak,Dekor yanak,18,2200,600,ceviz;pervaz,Pervaz,70,2100,18,beyaz;basamak,Basamak,800,40,280,mese");
more("Profil ve ahşap", "torna,Torna ayak,70,450,70,ceviz;cubuk,Yuvarlak çubuk,30,900,30,kayin;sutun,Yuvarlak kolon,150,2200,150,beyaz;disk,Yuvarlak raf,400,18,400,mese");
more("Metal ve donanım", "profil,Metal profil,1200,30,30,mat_siyah;direk,Metal dikme,30,2000,30,mat_siyah;boru,Metal boru,800,30,30,pirinc;menfez,Havalandırma ızgarası,400,80,10,metal;kablo,Kablo kapağı,80,10,80,mat_siyah;teker,Teker,60,60,60,mat_siyah;kosebent,Köşebent,60,60,40,metal", true);
more("Döşeme ve dekor", "puf,Puf,450,420,450,kumas;kirlent,Kırlent,450,450,120,pudra;hali,Halı,2000,10,1400,kumas;perde,Perde,900,2300,60,krem;tablo,Tablo,700,500,30,hardal;saat,Duvar saati,350,350,40,siyah;vazo,Vazo,160,320,160,petrol;kitap,Kitap dizisi,300,240,180,bordo;abajur,Abajur,300,350,300,krem;bitki,Saksı bitkisi,300,600,300,yesil", true);
more("Beyaz eşya ve tesisat", "klozet,Klozet,380,420,650,beyaz;dus,Duş camı,900,2000,8,cam;kuvet,Küvet,1700,550,750,beyaz;klima,Klima,900,300,220,beyaz;sofben,Termosifon,450,800,450,beyaz;kahve,Kahve makinesi,300,380,400,siyah;bilgisayar,Monitör,610,360,40,siyah;kasa,Bilgisayar kasası,220,460,450,siyah", true);
more("Oturma ve mobilya", "kanepe,Kanepe,2100,850,900,kumas;koltuk,Tekli koltuk,850,850,900,kumas;sandalye,Sandalye,450,900,450,kayin;ofiskoltuk,Ofis koltuğu,600,1000,600,siyah", true);
export const CYL = new Set("silindir yuvarlak saksi batarya torna cubuk sutun disk direk teker puf saat vazo abajur bitki".split(" "));
export const ROD = new Set(["aski", "boru"]);

/** Sürüklerken kenar ve merkezleri komşulara yapıştırır (25 mm). */
export function snap(v: number, size: number, targets: number[]) {
  let best = Math.round(v / 10) * 10, dist = 25;
  for (const t of targets) for (const o of [-size / 2, 0, size / 2]) {
    const diff = Math.abs(v + o - t);
    if (diff < dist) { dist = diff; best = t - o; }
  }
  return best;
}
