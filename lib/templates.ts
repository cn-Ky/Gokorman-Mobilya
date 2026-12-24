import { CATALOG, Config } from "./catalog";
import type { Extra } from "./extras";

const base: Config = { name: "", type: "cabinet", w: 600, h: 720, d: 580, t: 18, cols: 1, shelves: 1, drawers: 0, doors: true, lift: 0, body: "beyaz", front: "mese" };
const push = (cat: string, k: Config) => (CATALOG[cat] ??= []).push(k);
// ad,genişlik,yükseklik,derinlik,bölme,raf,çekmece,kapak(0/1),yerden,ön yüz,kapak modeli
const cabinets = (cat: string, list: string) => list.split(";").forEach(row => {
  const [name, w, h, d, cols, shelves, drawers, doors, lift, front, style] = row.split(",");
  push(cat, { ...base, name, w: +w, h: +h, d: +d, cols: +cols, shelves: +shelves, drawers: +drawers, doors: doors === "1", lift: +lift, front, style: (style || "duz") as Config["style"] });
});
cabinets("Mutfak", "Çekmeceli alt modül,600,870,580,1,0,4,0,0,antrasit;Evye dolabı,800,870,580,2,0,0,1,0,beyaz;Camlı üst dolap,900,720,340,2,2,0,1,1450,antrasit,cerceve;Aspiratör üstü,600,400,340,1,0,0,1,1770,beyaz;Açık üst raf,900,360,300,3,0,0,0,1600,mese;Fırın boy dolabı,600,2200,580,1,4,2,1,0,kasmir;Ada ünitesi,1800,900,900,3,1,1,1,0,yesil");
cabinets("Banyo", "Ayna dolabı,800,700,160,2,2,0,1,1300,ayna;Çamaşır makinesi dolabı,700,2100,620,1,2,0,0,0,beyaz;Havlu rafı,400,900,250,1,3,0,0,900,kayin;Çift lavabo dolabı,1400,500,480,4,0,1,1,350,ceviz");
cabinets("Salon", "Vitrin,1000,2000,420,2,4,1,1,0,ceviz,cerceve;Konsol,1800,800,450,4,1,1,1,0,lacivert;Duvar rafı,1500,300,250,3,0,0,0,1500,mese;Büfe,1600,900,480,3,1,1,1,0,petrol;Modüler kitaplık,2400,2200,350,4,5,0,0,0,disbudak");
cabinets("Oturma ve yatak odası", "Sürme görünümlü gardırop,1800,2400,650,2,4,2,1,0,ayna;Şifonyer,1000,900,480,1,0,4,0,0,kasmir;Yüklük,1200,2400,600,2,3,0,1,0,beyaz;Çamaşır dolabı,800,1800,450,2,4,1,1,0,pudra");
cabinets("Antre ve çocuk odası", "Vestiyer,1400,2200,450,3,3,1,1,0,venge;Oyuncak dolabı,1200,800,400,4,1,0,0,0,hardal;Antre aynalı dolap,600,1900,350,1,5,0,1,0,ayna");
cabinets("Ofis ve şirket", "Keson,450,600,550,1,0,3,0,0,antrasit;Arşiv dolabı,2000,2100,450,4,5,0,1,0,gri;Camlı evrak dolabı,900,2000,420,2,4,0,1,0,antrasit,cam");
cabinets("Ortak alan ve ticari", "Kafe bar tezgâhı,2400,1100,600,4,1,1,1,0,venge;Eczane rafı,2000,2200,350,4,6,0,0,0,beyaz;Butik teşhir,1200,1800,450,2,3,1,0,0,mese;Mutfak deposu,1000,2000,600,2,4,0,0,0,gri;Otel minibar,700,900,550,1,1,1,1,0,ceviz;Okul dolabı,1800,1800,450,6,1,0,1,0,lacivert");

// Parçalardan oluşan şablonlar: tür,x,y,z,en,boy,derinlik,malzeme
const sets = (cat: string, name: string, w: number, h: number, d: number, parts: string) =>
  push(cat, { ...base, name, type: "free", w, h, d, extras: parts.split(";").map((row, i): Extra => {
    const [kind, x, y, z, pw, ph, pd, mat] = row.split(",");
    return { id: `${name}-${i}`, kind, x: +x, y: +y, z: +z, w: +pw, h: +ph, d: +pd, mat };
  }) });
sets("Yatak ve oturma takımları", "Çift kişilik karyola", 1700, 900, 2100, "panel,-830,200,0,40,250,2000,mese;panel,830,200,0,40,250,2000,mese;panel,0,200,1000,1700,250,40,mese;baslik,0,550,-1020,1700,700,80,kumas;yatak,0,330,0,1600,250,2000,kumas;ayak,-800,40,950,80,80,80,mese;ayak,800,40,950,80,80,80,mese");
sets("Yatak ve oturma takımları", "Ranza", 1000, 1900, 2000, "dikme,-480,900,-970,60,1800,60,cam_agaci;dikme,480,900,-970,60,1800,60,cam_agaci;dikme,-480,900,970,60,1800,60,cam_agaci;dikme,480,900,970,60,1800,60,cam_agaci;tabla,0,300,0,960,30,1940,cam_agaci;yatak,0,390,0,900,150,1900,kumas;tabla,0,1300,0,960,30,1940,cam_agaci;yatak,0,1390,0,900,150,1900,kumas;cita,0,1600,980,900,80,20,cam_agaci");
sets("Yatak ve oturma takımları", "Üçlü kanepe", 2100, 850, 900, "panel,0,200,0,2100,200,900,ceviz;minder,-640,380,60,640,160,750,kumas;minder,0,380,60,640,160,750,kumas;minder,640,380,60,640,160,750,kumas;baslik,0,620,-370,2100,460,160,kumas;panel,-1000,450,0,100,320,900,ceviz;panel,1000,450,0,100,320,900,ceviz");
sets("Masa ve sandalye", "Sandalye", 450, 900, 450, "ayak,-200,225,200,40,450,40,kayin;ayak,200,225,200,40,450,40,kayin;ayak,-200,450,-200,40,900,40,kayin;ayak,200,450,-200,40,900,40,kayin;tabla,0,465,0,450,30,450,kayin;cita,0,820,-200,360,100,20,kayin");
sets("Masa ve sandalye", "Yuvarlak yemek masası", 1100, 750, 1100, "yuvarlak,0,735,0,1100,30,1100,ceviz;silindir,0,370,0,120,700,120,mat_siyah;yuvarlak,0,15,0,600,30,600,mat_siyah");
sets("Masa ve sandalye", "Bank", 1400, 450, 400, "tabla,0,430,0,1400,40,400,mese;panel,-600,205,0,40,410,360,mese;panel,600,205,0,40,410,360,mese;cita,0,250,0,1160,80,20,mese");
sets("Mutfak", "Düz mutfak takımı", 3000, 2200, 600, "modul,-1100,430,0,800,860,580,beyaz;firin,-400,430,0,595,595,560,siyah;modul,400,430,0,1000,860,580,beyaz;bulasik,1200,430,0,598,815,570,metal;tezgah,0,880,10,3000,40,620,granit;ocak,-400,906,0,580,12,500,siyah;lavabo,600,850,0,500,140,400,metal;batarya,600,1050,-180,40,300,40,metal;modul,-1100,1810,-120,800,720,340,beyaz;davlumbaz,-400,1750,-60,600,350,450,metal;modul,600,1810,-120,1400,720,340,beyaz");
sets("Salon", "TV duvar ünitesi", 2800, 2200, 420, "modul,0,200,0,2800,400,420,ceviz;tv,0,1100,-150,1450,830,40,siyah;modul,-1150,1250,-60,500,1600,300,beyaz;raf,600,1750,-80,1500,30,260,ceviz;led,600,1725,0,1500,10,15,led");
