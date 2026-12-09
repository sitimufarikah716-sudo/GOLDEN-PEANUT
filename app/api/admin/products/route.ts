import { NextResponse } from "next/server";
import { admin, } from "@/lib/supabase";
import { requireAdmin } from "@/lib/auth";

const clean = (b: any) => ({
  name: String(b.name || "").trim(), description: b.description || null,
  category_id: b.category_id ? Number(b.category_id) : null,
  price: Math.round(Number(b.price)), stock: Math.round(Number(b.stock)),
  image_url: b.image_url || null, active: !!b.active,
});
const bad = (p: any) => !p.name || !(p.price >= 0) || !(p.stock >= 0);
async function guard() { return (await requireAdmin()) ? null : NextResponse.json({ error: "Forbidden" }, { status: 403 }); }

export async function POST(req: Request) {
  const g = await guard(); if (g) return g;
  const p = clean(await req.json()); if (bad(p)) return NextResponse.json({ error: "Data produk tidak valid" }, { status: 400 });
  const { error } = await admin().from("products").insert(p);
  return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ ok: true });
}
export async function PUT(req: Request) {
  const g = await guard(); if (g) return g;
  const b = await req.json(); const p = clean(b); if (bad(p)) return NextResponse.json({ error: "Data produk tidak valid" }, { status: 400 });
  const { error } = await admin().from("products").update(p).eq("id", b.id);
  return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ ok: true });
}
export async function DELETE(req: Request) {
  const g = await guard(); if (g) return g;
  const { id } = await req.json();
  const { error } = await admin().from("products").delete().eq("id", id); // riwayat pesanan aman: order_items menyimpan snapshot
  return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json({ ok: true });
}
