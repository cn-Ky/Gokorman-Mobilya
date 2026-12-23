import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
export const password = () => process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === "development" ? "demo1234" : "");
export const token = () => createHmac("sha256", password()).update("yonetim").digest("hex");
export async function isAdmin() {
  const c = (await cookies()).get("admin")?.value ?? "";
  return !!password() && c.length === 64 && timingSafeEqual(Buffer.from(c), Buffer.from(token()));
}
