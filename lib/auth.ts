import { supabase } from "./supabase";

export async function isAdmin() {
  const client = await supabase();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return false;
  const { data } = await client.rpc("is_admin");
  return data === true;
}
