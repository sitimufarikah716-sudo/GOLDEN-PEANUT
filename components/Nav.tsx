"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { browserSupa } from "@/lib/supabase-browser";
import { useCart } from "@/lib/cart";
export default function Nav({ role }: { role: string | null }) {
  const r = useRouter(); const n = useCart().reduce((a, i) => a + i.qty, 0);
  return (
    <header className="bg-bark text-shell">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-5 px-4 py-3">
        <Link href="/" className="mr-auto text-xl font-bold text-gold">Golden Peanut</Link>
        <Link href="/products">Produk</Link>
        {role === "admin" && <Link href="/admin">Dashboard</Link>}
        {role && <Link href="/cart">Keranjang ({n})</Link>}
        {role && <Link href="/orders">Pesanan Saya</Link>}
        {role ? <button onClick={async () => { await browserSupa().auth.signOut(); r.push("/login"); r.refresh(); }}>Keluar</button>
              : <Link href="/login">Masuk</Link>}
      </nav>
    </header>
  );
}
