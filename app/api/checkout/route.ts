import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase";
import { currentUser } from "@/lib/auth";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const midtransClient = require("midtrans-client");

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Silakan login" }, { status: 401 });
  const { items, address } = await req.json();
  if (!Array.isArray(items) || !items.length || !address?.trim())
    return NextResponse.json({ error: "Keranjang atau alamat kosong" }, { status: 400 });

  const db = admin();
  // Harga & stok selalu dibaca dari database, bukan dari data kiriman klien
  const { data, error } = await db.rpc("create_order", {
    p_user: user.id,
    p_items: items.map((i: any) => ({ id: i.id, qty: Number(i.qty) })),
    p_address: address.trim(),
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  const o = data[0];

  try {
    const snap = new midtransClient.Snap({
      isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
      serverKey: process.env.MIDTRANS_SERVER_KEY,
      clientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY,
    });
    const trx = await snap.createTransaction({
      transaction_details: { order_id: o.code, gross_amount: o.total },
      customer_details: { first_name: user.full_name || "Pelanggan", email: user.email, phone: user.phone || undefined },
      enabled_payments: ["bank_transfer", "gopay", "shopeepay", "qris", "other_qris"],
      expiry: { unit: "hour", duration: 24 },
    });
    await db.from("payments").insert({ order_id: o.order_id, gateway_order_id: o.code, snap_token: trx.token });
    return NextResponse.json({ token: trx.token, code: o.code });
  } catch (e: any) {
    await db.rpc("release_stock", { p_order: o.order_id }); // gagal membuat transaksi: kembalikan stok
    return NextResponse.json({ error: "Gagal membuat pembayaran: " + e.message }, { status: 502 });
  }
}
