import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/auth";
const ALLOWED = ["diproses", "dikirim", "selesai"]; // 'dibayar' hanya boleh diubah oleh webhook
export async function PATCH(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id, status } = await req.json();
  if (!ALLOWED.includes(status)) return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
  const db = admin();
  const { data: o } = await db.from("orders").select("user_id,code,status").eq("id", id).single();
  if (!o || o.status === "menunggu_pembayaran" || o.status === "dibatalkan")
    return NextResponse.json({ error: "Pesanan belum dibayar" }, { status: 400 });
  await db.from("orders").update({ status }).eq("id", id);
  await db.from("notifications").insert({ user_id: o.user_id, message: `Pesanan ${o.code} kini berstatus: ${status}.` });
  return NextResponse.json({ ok: true });
}
