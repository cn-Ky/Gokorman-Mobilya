"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";
import { isAdmin } from "@/lib/auth";
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim().slice(0, 500);
export type State = { ok?: number; error?: string };
export async function createRequest(_: State, f: FormData): Promise<State> {
  const name = s(f, "Ad soyad"), phone = s(f, "Telefon");
  if (name.length < 3 || !/^[0-9+ ]{10,17}$/.test(phone)) return { error: "Ad soyadı ve telefon numarasını kontrol edin." };
  const details = [...f.keys()].filter((k) => !k.startsWith("$") && !["Talep", "Ad soyad", "Telefon"].includes(k) && s(f, k)).map((k) => `${k}: ${s(f, k)}`).join("\n");
  const { data, error } = await (await supabase()).rpc("create_request", { p_type: s(f, "Talep"), p_name: name, p_phone: phone, p_details: details });
  if (error) { console.error("Talep kaydedilemedi:", error.message); return { error: "Talep şu an kaydedilemedi. Lütfen tekrar deneyin veya WhatsApp'tan yazın." }; }
  return { ok: Number(data) };
}
export async function login(f: FormData) {
  const { error } = await (await supabase()).auth.signInWithPassword({ email: s(f, "email"), password: String(f.get("password") ?? "") });
  redirect(error ? "/yonetim?hata=1" : "/yonetim");
}
export async function logout() { await (await supabase()).auth.signOut(); redirect("/yonetim"); }
async function guard() { if (!(await isAdmin())) redirect("/yonetim"); }
async function saveImage(slug: string, f: FormData) {
  const file = f.get("image");
  if (!(file instanceof File) || !file.size || file.size >= 4e6 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) return;
  const client = await supabase();
  const path = `${slug}-${Date.now()}.${file.type.split("/")[1]}`;
  const bucket = client.storage.from("products");
  check((await bucket.upload(path, file, { contentType: file.type })).error);
  check((await client.from("products").update({ image: bucket.getPublicUrl(path).data.publicUrl }).eq("slug", slug)).error);
}
function check(error: { message: string } | null) { if (error) throw new Error(error.message); }
const num = (f: FormData, k: string) => Math.max(0, Math.round(Number(f.get(k)) || 0));
export async function updateProduct(f: FormData) {
  await guard();
  const slug = s(f, "slug");
  check((await (await supabase()).from("products").update({ price: num(f, "price"), oldPrice: num(f, "oldPrice") || null, stock: num(f, "stock") }).eq("slug", slug)).error);
  await saveImage(slug, f);
  revalidatePath("/", "layout");
}
export async function addProduct(f: FormData) {
  await guard();
  const slug = s(f, "name").toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString(36);
  check((await (await supabase()).from("products").insert({
    slug, name: s(f, "name"), category: s(f, "category"), room: s(f, "room"), brand: s(f, "brand"), price: num(f, "price"), condition: s(f, "condition"),
    size: s(f, "size"), color: s(f, "color"), material: s(f, "material"), stock: num(f, "stock"), text: s(f, "text"),
  })).error);
  await saveImage(slug, f);
  revalidatePath("/", "layout");
}
export async function setStatus(f: FormData) {
  await guard();
  check((await (await supabase()).from("requests").update({ status: s(f, "status") }).eq("id", num(f, "id"))).error);
  revalidatePath("/yonetim");
}
