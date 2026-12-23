import { DatabaseSync } from "node:sqlite";
import type { Product } from "./data";
let d: DatabaseSync | undefined;
export function db() {
  if (d) return d;
  d = new DatabaseSync("data.db");
  d.exec(`CREATE TABLE IF NOT EXISTS products(slug TEXT PRIMARY KEY,name TEXT,category TEXT,room TEXT,brand TEXT,price INTEGER,oldPrice INTEGER,condition TEXT,size TEXT,color TEXT,material TEXT,stock INTEGER,text TEXT,image BLOB,mime TEXT);
  CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY,created TEXT DEFAULT (datetime('now','localtime')),type TEXT,name TEXT,phone TEXT,details TEXT,status TEXT DEFAULT 'Yeni');`);
  if (!d.prepare("SELECT 1 FROM products").get()) {
    const q = d.prepare("INSERT INTO products(slug,name,category,room,brand,price,oldPrice,condition,size,color,material,stock,text) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)");
    q.run("mese-yemek-masasi","Meşe yemek masası","Masa","Yemek odası","Gökorman",18500,null,"Sıfır","180 × 90 × 76 cm","Doğal meşe","Masif meşe",3,"Altı kişilik, yağlı yüzeyli masif masa.");
    q.run("keten-kanepe","Keten üçlü kanepe","Kanepe","Salon","Gökorman",27900,32000,"Sıfır","220 × 95 × 82 cm","Kum","Keten, kayın",2,"Kılıfı yıkanabilen geniş oturumlu kanepe.");
    q.run("ceviz-komodin","Ceviz komodin","Komodin","Yatak odası","Gökorman",4200,null,"Sıfır","50 × 40 × 55 cm","Ceviz","Ceviz kaplama",8,"İki çekmeceli, yavaş kapanan raylı.");
    q.run("vintage-berjer","Vintage berjer","Koltuk","Salon","Diğer",6500,null,"İkinci el","75 × 80 × 100 cm","Koyu yeşil","Kadife, gürgen",1,"Elden geçirilmiş, kumaşı yenilenmiş tek parça.");
  }
  return d;
}
const cols = "slug,name,category,room,brand,price,oldPrice,condition,size,color,material,stock,text,image IS NOT NULL AS hasImage";
export const allProducts = () => db().prepare(`SELECT ${cols} FROM products ORDER BY rowid`).all().map((r) => ({ ...r })) as unknown as Product[];
export const liveProducts = () => allProducts().filter((p) => p.stock > 0);
