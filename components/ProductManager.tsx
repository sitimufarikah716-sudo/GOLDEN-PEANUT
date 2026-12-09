"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
const empty = { id: "", name: "", description: "", category_id: "", price: 0, stock: 0, image_url: "", active: true };
export default function ProductManager({ products, categories }: { products: any[]; categories: any[] }) {
  const r = useRouter(); const [f, setF] = useState<any>(null); const [q, setQ] = useState(""); const [msg, setMsg] = useState("");
  async function call(method: string, body: any) {
    const res = await fetch("/api/admin/products", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await res.json(); setMsg(res.ok ? "Tersimpan." : j.error); if (res.ok) { setF(null); r.refresh(); }
  }
  const shown = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4">
      <div className="flex gap-2"><input className="input" placeholder="Cari produk" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-gold whitespace-nowrap" onClick={() => setF({ ...empty })}>Tambah produk</button></div>
      {msg && <p className="text-sm">{msg}</p>}
      {f && <form className="card grid gap-2 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); call(f.id ? "PUT" : "POST", f); }}>
        <input className="input" placeholder="Nama" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <select className="input" value={f.category_id ?? ""} onChange={(e) => setF({ ...f, category_id: e.target.value })}><option value="">Tanpa kategori</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <input className="input" type="number" min={0} placeholder="Harga" required value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />
        <input className="input" type="number" min={0} placeholder="Stok" required value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value })} />
        <input className="input sm:col-span-2" placeholder="URL foto produk" value={f.image_url ?? ""} onChange={(e) => setF({ ...f, image_url: e.target.value })} />
        <textarea className="input sm:col-span-2" placeholder="Deskripsi" value={f.description ?? ""} onChange={(e) => setF({ ...f, description: e.target.value })} />
        <label><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /> Tersedia</label>
        <div className="space-x-2"><button className="btn">Simpan produk</button><button type="button" className="underline" onClick={() => setF(null)}>Batal</button></div>
      </form>}
      <table className="card w-full"><thead><tr><th>Nama</th><th>Harga</th><th>Stok</th><th>Status</th><th></th></tr></thead><tbody>
        {shown.map((p) => <tr key={p.id}><td>{p.name}</td><td>Rp {p.price.toLocaleString("id-ID")}</td><td>{p.stock}</td><td>{p.active ? "Tersedia" : "Nonaktif"}</td>
          <td className="space-x-3"><button className="underline" onClick={() => setF(p)}>Edit</button>
            <button className="underline" onClick={() => confirm(`Hapus ${p.name}?`) && call("DELETE", { id: p.id })}>Hapus</button></td></tr>)}
      </tbody></table>
    </div>
  );
}
