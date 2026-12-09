import { NextResponse } from "next/server";
import crypto from "crypto";
import { admin } from "@/lib/supabase";

export async function POST(req: Request) {
  const b = await req.json();
  // 1) Validasi tanda tangan Midtrans: sha512(order_id + status_code + gross_amount + serverKey)
  const expected = crypto.createHash("sha512")
    .update(b.order_id + b.status_code + b.gross_amount + process.env.MIDTRANS_SERVER_KEY).digest("hex");
  if (expected !== b.signature_key) return NextResponse.json({ error: "invalid signature" }, { status: 403 });

  const db = admin();
  const { data: order } = await db.from("orders").select("id,user_id,total,status").eq("code", b.order_id).single();
  if (!order) return NextResponse.json({ ok: true }); // order tidak dikenal; balas 200 agar tidak di-retry
  // 2) Nominal harus sama dengan total di database
  if (Math.round(Number(b.gross_amount)) !== order.total) return NextResponse.json({ error: "amount mismatch" }, { status: 400 });

  const t = b.transaction_status;
  let pay: "pending" | "success" | "failed" | "expired" = "pending";
  if (t === "settlement" || (t === "capture" && b.fraud_status === "accept")) pay = "success";
  else if (t === "expire") pay = "expired";
  else if (["deny", "cancel", "failure"].includes(t)) pay = "failed";

  await db.from("payments").update({ status: pay, method: b.payment_type, raw: b, updated_at: new Date().toISOString() }).eq("gateway_order_id", b.order_id);

  if (pay === "success" && order.status === "menunggu_pembayaran") {
    await db.from("orders").update({ status: "dibayar" }).eq("id", order.id);
    await db.from("notifications").insert({ user_id: order.user_id, message: `Pembayaran pesanan ${b.order_id} berhasil.` });
  } else if (pay === "failed" || pay === "expired") {
    await db.rpc("release_stock", { p_order: order.id });
    await db.from("notifications").insert({ user_id: order.user_id, message: `Pembayaran pesanan ${b.order_id} ${pay === "expired" ? "kedaluwarsa" : "gagal"}.` });
  }
  return NextResponse.json({ ok: true });
}
