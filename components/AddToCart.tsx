"use client";
import { readCart, writeCart } from "@/lib/cart";
export default function AddToCart({ p }: { p: any }) {
  return <button className="btn-gold" disabled={p.stock < 1} onClick={() => {
    const c = readCart(); const i = c.find((x) => x.id === p.id);
    if (i) i.qty = Math.min(i.qty + 1, p.stock); else c.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
    writeCart(c);
  }}>{p.stock < 1 ? "Stok habis" : "Tambah ke keranjang"}</button>;
}
