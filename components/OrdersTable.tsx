"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function OrdersTable({ orders }: { orders: any[] }) {
  const r = useRouter(); const [q, setQ] = useState(""); const [st, setSt] = useState(""); const [err, setErr] = useState("");
  async function setStatus(id: string, status: string) {
    const res = await fetch("/api/admin/orders", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    if (!res.ok) setErr((await res.json()).error); else { setErr(""); r.refresh(); }
  }
  const shown = orders.filter((o) => (!st || o.status === st) && (o.code + (o.profiles?.full_name || "")).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-3">
      <div className="flex gap-2"><input className="input" placeholder="Cari ID pesanan / pelanggan" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input max-w-52" value={st} onChange={(e) => setSt(e.target.value)}><option value="">Semua status</option>
          {["menunggu_pembayaran", "dibayar", "diproses", "dikirim", "selesai", "dibatalkan"].map((s) => <option key={s}>{s}</option>)}</select></div>
      {err && <p className="text-red-700">{err}</p>}
      <table className="card w-full"><thead><tr><th>ID</th><th>Pelanggan</th><th>Produk</th><th>Total</th><th>Bayar</th><th>Status</th></tr></thead><tbody>
        {shown.map((o) => <tr key={o.id}><td>{o.code}</td><td>{o.profiles?.full_name}</td>
          <td className="text-sm">{o.order_items.map((i: any) => `${i.product_name} ×${i.qty}`).join(", ")}</td>
          <td>Rp {o.total.toLocaleString("id-ID")}</td><td>{o.payments?.[0]?.status ?? "-"} {o.payments?.[0]?.method ?? ""}</td>
          <td>{["dibayar", "diproses", "dikirim", "selesai"].includes(o.status)
            ? <select className="input" value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>{["dibayar", "diproses", "dikirim", "selesai"].map((s) => <option key={s} disabled={s === "dibayar"}>{s}</option>)}</select>
            : o.status}</td></tr>)}
      </tbody></table>
    </div>
  );
}
