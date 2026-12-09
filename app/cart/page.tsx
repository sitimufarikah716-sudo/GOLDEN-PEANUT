"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { readCart, writeCart, useCart } from "@/lib/cart";
declare global { interface Window { snap: any } }
export default function Cart() {
  const items = useCart(); const r = useRouter(); const [addr, setAddr] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const total = items.reduce((a, i) => a + i.price * i.qty, 0);
  const setQty = (id: string, d: number) => writeCart(readCart().map((i) => i.id === id ? { ...i, qty: Math.max(1, i.qty + d) } : i));
  const del = (id: string) => writeCart(readCart().filter((i) => i.id !== id));
  async function checkout() {
    setErr(""); setBusy(true);
    const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items, address: addr }) });
    const j = await res.json(); setBusy(false);
    if (!res.ok) return setErr(j.error);
    writeCart([]);
    const done = () => { r.push("/orders"); r.refresh(); };
    window.snap.pay(j.token, { onSuccess: done, onPending: done, onClose: done, onError: done });
  }
  if (!items.length) return <p>Keranjang masih kosong.</p>;
  return (
    <div className="space-y-4">
      <table className="w-full card"><thead><tr><th>Produk</th><th>Harga</th><th>Jumlah</th><th></th></tr></thead><tbody>
        {items.map((i) => <tr key={i.id}><td>{i.name}</td><td>Rp {i.price.toLocaleString("id-ID")}</td>
          <td><button onClick={() => setQty(i.id, -1)}>−</button> {i.qty} <button onClick={() => setQty(i.id, 1)}>+</button></td>
          <td><button className="underline" onClick={() => del(i.id)}>Hapus</button></td></tr>)}
      </tbody></table>
      <textarea className="input" placeholder="Alamat pengiriman lengkap" value={addr} onChange={(e) => setAddr(e.target.value)} />
      <p className="text-lg font-bold">Total: Rp {total.toLocaleString("id-ID")}</p>
      <p className="text-sm">Ongkos kirim belum dihitung di versi ini. Anda memilih transfer bank, e-wallet, atau QRIS pada jendela pembayaran.</p>
      {err && <p className="text-red-700">{err}</p>}
      <button className="btn-gold" disabled={busy || !addr.trim()} onClick={checkout}>{busy ? "Memproses…" : "Bayar sekarang"}</button>
    </div>
  );
}
