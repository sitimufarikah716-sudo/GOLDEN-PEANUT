import Link from "next/link";
import { supa } from "@/lib/supabase";
export const dynamic = "force-dynamic";
export default async function Home() {
  const { data: promos } = await supa().from("promotions").select("*");
  return (
    <div className="space-y-8 py-8">
      <section className="rounded-xl bg-shell p-10">
        <h1 className="text-4xl font-bold">Kacang pilihan, dipanggang dengan sabar.</h1>
        <p className="mt-3 max-w-xl">Kacang tanah, mete, dan almond Golden Peanut, dikirim langsung ke rumah Anda.</p>
        <Link href="/products" className="btn-gold mt-6">Lihat produk</Link>
      </section>
      {!!promos?.length && <section className="grid gap-4 sm:grid-cols-2">
        {promos.map((p: any) => <div key={p.id} className="card"><b>{p.title}</b><p>{p.description}</p></div>)}
      </section>}
    </div>
  );
}
