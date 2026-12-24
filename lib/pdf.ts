import { jsPDF } from "jspdf";
import { Config, MATERIALS } from "./catalog";
import { Panel, report, bands, hardware } from "./engine";

const W = 1240, H = 1754, M = 80; // A4, 150 dpi; canvas kullanımı Türkçe karakterleri korur
type C = CanvasRenderingContext2D;
const img = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const text = (c: C, s: string, x: number, y: number, size = 22, bold = false) => { c.fillStyle = "#2b211b"; c.font = `${bold ? "bold " : ""}${size}px Arial`; c.fillText(s, x, y); };
const line = (c: C, a: number, b: number, x: number, y: number, color = "#2b211b", width = 2) => { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); };
const cm = (mm: number) => (mm / 10).toLocaleString("tr-TR") + " cm";
function dims(c: C, x: number, y: number, w: number, h: number, wl: string, hl: string) {
  line(c, x, y + h + 20, x + w, y + h + 20); line(c, x - 20, y, x - 20, y + h);
  for (const p of [x, x + w]) line(c, p, y + h + 10, p, y + h + 30);
  for (const p of [y, y + h]) line(c, x - 30, p, x - 10, p);
  c.textAlign = "center"; text(c, wl, x + w / 2, y + h + 48, 20);
  c.save(); c.translate(x - 30, y + h / 2); c.rotate(-Math.PI / 2); text(c, hl, 0, 0, 20); c.restore(); c.textAlign = "left";
}

export async function downloadPdf(k: Config, panels: Panel[], shot: string, showPrice: boolean) {
  const r = report(k, panels), logo = await img("/icon.svg"), view = await img(shot);
  const pages: HTMLCanvasElement[] = [];
  let c!: C, y = 0;
  const page = (title: string) => {
    const el = document.createElement("canvas"); el.width = W; el.height = H; pages.push(el);
    c = el.getContext("2d")!; c.fillStyle = "#fff"; c.fillRect(0, 0, W, H);
    c.drawImage(logo, M, 50, 70, 70); text(c, "Gökorman", M + 90, 98, 36, true); text(c, title, M, 180, 30, true); y = 230;
  };
  const row = (s: string, size = 21, bold = false) => { if (y > H - M) page("Devamı"); text(c, s, M, y, size, bold); y += size + 14; };

  page(`${k.name}: proje özeti`);
  row(`Müşteri: ${k.customer || "-"}     Teslim: ${k.due ? new Date(k.due).toLocaleDateString("tr-TR") : "-"}`);
  row(`Genişlik ${cm(k.w)}, yükseklik ${cm(k.h)}, derinlik ${cm(k.d)}`);
  row(`Gövde: ${MATERIALS[k.body].label}${k.type === "cabinet" ? `, ön yüz: ${MATERIALS[k.front].label}` : ""}`);
  if (k.lift) row(`Yerden montaj yüksekliği: ${cm(k.lift)}`);
  if (showPrice) row(`Teklif tutarı (tahmini): ${Math.round(r.total).toLocaleString("tr-TR")} TL`, 26, true);
  const s = Math.min((W - 2 * M) / view.width, (H - y - M) / view.height);
  c.drawImage(view, M, y, view.width * s, view.height * s);

  page("Ölçülü görünüşler (numaralar parça listesindeki P numaralarıdır)");
  const sc = Math.min(900 / k.w, 620 / k.h), ox = 170, oy = 260;
  for (const p of [...panels].filter(p => p.mat !== "back").sort((a, b) => a.pos[2] - b.pos[2])) {
    const pw = p.size[(p.rot ?? 0) % 180 ? 2 : 0] * sc, ph = p.size[1] * sc, px = ox + (p.pos[0] + k.w / 2) * sc - pw / 2, py = oy + (k.h + k.lift - p.pos[1]) * sc - ph / 2;
    c.strokeStyle = "#2b211b"; c.lineWidth = 2; c.strokeRect(px, py, pw, ph);
    const no = r.rows.findIndex(x => x.ids.includes(panels.indexOf(p))) + 1;
    if (no) text(c, "P" + no, px + pw / 2 - 10, py + ph / 2 + 6, 17);
  }
  dims(c, ox, oy, k.w * sc, k.h * sc, "Ön görünüş: " + cm(k.w), cm(k.h));
  const ty = 1020, ts = Math.min(900 / k.w, 500 / k.d);
  c.strokeRect(ox, ty, k.w * ts, k.d * ts); dims(c, ox, ty, k.w * ts, k.d * ts, "Üst görünüş: " + cm(k.w), cm(k.d));

  page("Parçalar ve kesim ölçüleri");
  row(`Toplam ${panels.length} parça, yaklaşık ${r.sheets} plaka. Sarı kalın çizgi: kenar bandı.`);
  r.rows.forEach((p, i) => {
    if (y > H - 330) page("Parçalar (devam)");
    row(`P${i + 1}  ${p.name}, ${p.qty} adet, ${p.mat}, kalınlık ${p.t} mm`, 22, true);
    const f = Math.min(600 / p.l, 180 / p.w), pw = p.l * f, ph = Math.max(p.w * f, 12), px = 170;
    c.strokeStyle = "#2b211b"; c.lineWidth = 2; c.strokeRect(px, y, pw, ph);
    for (let n = 0; n < p.long; n++) line(c, px, y + n * ph, px + pw, y + n * ph, "#f2b705", 7);
    for (let n = 0; n < p.short; n++) line(c, px + n * pw, y, px + n * pw, y + ph, "#f2b705", 7);
    dims(c, px, y, pw, ph, cm(p.l), cm(p.w)); y += ph + 90;
  });

  page("Hırdavat ve montaj");
  hardware(k, panels).forEach(([n, q]) => row(`${n}: ${q}`));
  y += 20;
  const at = (name: string, f: (p: Panel) => number) => [...new Set(panels.filter(p => p.name === name).map(p => cm(Math.round(f(p)))))].join(", ");
  const added = (k.extras ?? []).map(x => `Ek parça ${x.name || x.kind}${x.rot ? ` (${x.rot}° döndürülmüş)` : ""}: merkezi orta eksenden ${cm(x.x)} (sağ +), zeminden ${cm(x.y + k.lift)}, derinlikte ${cm(x.z)} (ön +). Ölçü ${cm(x.w)} × ${cm(x.h)} × ${cm(x.d)}.`);
  const steps = k.type === "free" ? added : k.type === "table" ? [
    `Ayakları tablanın alt yüzüne, dış kenardan ayak ekseni ${cm(80)} içeride olacak şekilde işaretleyin.`,
    "Kuşağı iki ayağın arasına üstten hizalayıp her uçtan 2 konfirmatla bağlayın.",
    "Ayakları tablaya metal L bağlantıyla alttan vidalayın (tablayı delip geçmeyin)."] : [
    `Yan panel delikleri: alttan ${cm(k.t / 2)} ve ${cm(k.h - k.t / 2)} yükseklikte; önden ${cm(50)}, ${cm(k.d / 2)}, ${cm(k.d - 50)}.`,
    "Alt ve üst tablayı iki yan panelin arasına alın, dıştan konfirmat ile sıkın.",
    k.cols > 1 ? `Dikme merkezleri (sol dış kenardan): ${at("Dikme", p => p.pos[0] + k.w / 2)}. Alttan ve üstten vidalayın.` : "",
    k.drawers ? `Sabit raf merkezi (dolap altından): ${at("Sabit raf", p => p.pos[1] - k.lift) || "yok"}.` : "",
    "Köşegenleri ölçüp eşitleyin, arkalığı yaklaşık 15 cm arayla vidalayın.",
    k.shelves ? `Raf merkezleri (dolap altından): ${at("Raf", p => p.pos[1] - k.lift) || "raf için yer yok"}.` : "",
    k.drawers ? `Ray eksenleri (dolap altından): ${at("Çekmece ön", p => p.pos[1] - k.lift)}. Kutuyu kurup rayı takın, ön paneli en son hizalayın.` : "",
    k.doors ? "Menteşe: 35 mm yuva merkezi kapak kenarından 2,25 cm; uçtaki menteşeler üst ve alttan 10 cm, diğerleri eşit aralıklı." : "",
    k.lift ? "Dolabı askı aparatı ve duvar tipine uygun dübelle duvara sabitleyin." : k.h > 1200 ? "Devrilmeye karşı dolabı duvara sabitleyin." : ""];
  (k.type === "free" ? steps : [...steps, ...added]).filter(Boolean).forEach((s, i) => {
    let l = `${i + 1}.`;
    for (const word of s.split(" ")) { c.font = "21px Arial"; if (c.measureText(l + " " + word).width > W - 2 * M) { row(l); l = "   "; } l += " " + word; }
    row(l); y += 10;
  });
  row("Üretime başlamadan önce ölçüleri yerinde doğrulayın; ray ve menteşe paylarını ürün föyünden kontrol edin.", 18);

  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  pages.forEach((p, i) => { if (i) pdf.addPage(); pdf.addImage(p.toDataURL("image/jpeg", 0.9), "JPEG", 0, 0, 210, 297); });
  pdf.save(`gokorman-${k.name}.pdf`);
}
