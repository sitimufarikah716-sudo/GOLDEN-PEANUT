import { supa } from "@/lib/supabase";
import { rupiah } from "@/lib/auth";
export const dynamic = "force-dynamic";
const L: Record<string, string> = { menunggu_pembayaran: "Menunggu pembayaran", dibayar: "Pembayaran berhasil", diproses: "Diproses", dikirim: "Dikirim", selesai: "Selesai", dibatalkan: "Dibatalkan" };
export default async function Orders() {
  const s = supa();
  const [{ data: orders }, { data: notifs }] = await Promise.all([
    s.from("orders").select("*, order_items(*), payments(status,method)").order("created_at", { ascending: false }),
    s.from("notifications").select("*").order("created_at", { ascending: false }).limit(5),
  ]); // RLS memastikan hanya data milik pengguna ini
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Pesanan saya</h1>
      {!!notifs?.length && <div className="card"><b>Notifikasi</b>{notifs.map((n: any) => <p key={n.id} className="text-sm">{n.message}</p>)}</div>}
      {!orders?.length && <p>Anda belum punya pesanan.</p>}
      {orders?.map((o: any) => (
        <div key={o.id} className="card">
          <div className="flex justify-between"><b>{o.code}</b><span>{L[o.status]}</span></div>
          <p className="text-sm">{new Date(o.created_at).toLocaleString("id-ID")} · pembayaran: {o.payments?.[0]?.status ?? "-"} {o.payments?.[0]?.method ?? ""}</p>
          <ul className="my-2 text-sm">{o.order_items.map((i: any) => <li key={i.id}>{i.product_name} × {i.qty}</li>)}</ul>
          <b>{rupiah(o.total)}</b>
        </div>))}
    </div>
  );
}
