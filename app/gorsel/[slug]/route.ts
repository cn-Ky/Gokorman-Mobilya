import { db } from "@/lib/db";
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const r = db().prepare("SELECT image,mime FROM products WHERE slug=?").get((await params).slug) as { image: Uint8Array | null; mime: string } | undefined;
  return r?.image ? new Response(new Uint8Array(r.image), { headers: { "Content-Type": r.mime, "Cache-Control": "no-cache" } }) : new Response(null, { status: 404 });
}
