import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/auth";
export async function GET(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const u = new URL(req.url);
  const from = u.searchParams.get("from") || "1970-01-01", to = u.searchParams.get("to") || "2999-12-31";
  const { data } = await admin().from("orders")
    .select("code,created_at,total,status,order_items(product_name,qty,price),payments(method),profiles(full_name)")
    .in("status", ["dibayar", "diproses", "dikirim", "selesai"])
    .gte("created_at", from).lte("created_at", to + "T23:59:59").order("created_at");
  const q = (s: any) => `"${String(s ?? "").replace(/"/g, '""')}"`;
  const rows = ["Kode,Tanggal,Pelanggan,Produk,Metode,Total,Status"];
  (data || []).forEach((o: any) => rows.push([
    o.code, o.created_at.slice(0, 10), q(o.profiles?.full_name),
    q(o.order_items.map((i: any) => `${i.product_name} x${i.qty}`).join("; ")),
    o.payments?.[0]?.method ?? "", o.total, o.status].join(",")));
  return new NextResponse("\uFEFF" + rows.join("\n"), { headers: {
    "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="laporan-penjualan.csv"' } });
}
