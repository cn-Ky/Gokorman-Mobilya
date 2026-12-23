"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { isAdmin, password, token } from "@/lib/auth";
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim().slice(0, 500);
export type State = { ok?: number; error?: string };
export async function createRequest(_: State, f: FormData): Promise<State> {
  const name = s(f, "Ad soyad"), phone = s(f, "Telefon");
  if (name.length < 3 || !/^[0-9+ ]{10,17}$/.test(phone)) return { error: "Ad soyadı ve telefon numarasını kontrol edin." };
  const details = [...f.keys()].filter((k) => !k.startsWith("$") && !["Talep", "Ad soyad", "Telefon"].includes(k) && s(f, k)).map((k) => `${k}: ${s(f, k)}`).join("\n");
  const r = db().prepare("INSERT INTO requests(type,name,phone,details) VALUES(?,?,?,?)").run(s(f, "Talep"), name, phone, details);
  return { ok: Number(r.lastInsertRowid) };
}
export async function login(f: FormData) {
  const ok = !!password() && s(f, "password") === password();
  if (ok) (await cookies()).set("admin", token(), { httpOnly: true, sameSite: "strict", maxAge: 28800, path: "/" });
  else await new Promise((r) => setTimeout(r, 1000));
  redirect(ok ? "/yonetim" : "/yonetim?hata=1");
}
export async function logout() { (await cookies()).delete("admin"); redirect("/yonetim"); }
async function guard() { if (!(await isAdmin())) redirect("/yonetim"); }
async function saveImage(slug: string, f: FormData) {
  const file = f.get("image");
  if (file instanceof File && file.size && file.size < 4e6 && ["image/jpeg", "image/png", "image/webp"].includes(file.type))
    db().prepare("UPDATE products SET image=?, mime=? WHERE slug=?").run(new Uint8Array(await file.arrayBuffer()), file.type, slug);
}
const num = (f: FormData, k: string) => Math.max(0, Math.round(Number(f.get(k)) || 0));
export async function updateProduct(f: FormData) {
  await guard();
  const slug = s(f, "slug");
  db().prepare("UPDATE products SET price=?, oldPrice=?, stock=? WHERE slug=?").run(num(f, "price"), num(f, "oldPrice") || null, num(f, "stock"), slug);
  await saveImage(slug, f);
  revalidatePath("/", "layout");
}
export async function addProduct(f: FormData) {
  await guard();
  const slug = s(f, "name").toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString(36);
  db().prepare("INSERT INTO products(slug,name,category,room,brand,price,condition,size,color,material,stock,text) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)")
    .run(slug, s(f, "name"), s(f, "category"), s(f, "room"), s(f, "brand"), num(f, "price"), s(f, "condition"), s(f, "size"), s(f, "color"), s(f, "material"), num(f, "stock"), s(f, "text"));
  await saveImage(slug, f);
  revalidatePath("/", "layout");
}
export async function setStatus(f: FormData) {
  await guard();
  db().prepare("UPDATE requests SET status=? WHERE id=?").run(s(f, "status"), num(f, "id"));
  revalidatePath("/yonetim");
}
