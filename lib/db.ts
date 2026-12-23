import type { Product } from "./data";
import { supabase } from "./supabase";

export async function allProducts(): Promise<Product[]> {
  const { data, error } = await (await supabase()).from("products").select("*").order("id");
  if (error) throw new Error(`Ürünler okunamadı: ${error.message}`);
  return data as Product[];
}
export const liveProducts = async () => (await allProducts()).filter((p) => p.stock > 0);
