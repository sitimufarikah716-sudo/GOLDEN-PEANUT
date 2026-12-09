import { supa } from "@/lib/supabase";
import { rupiah } from "@/lib/auth";
import AddToCart from "@/components/AddToCart";
export const dynamic = "force-dynamic";
export default async function Products({ searchParams }: { searchParams: { q?: string; cat?: string } }) {
  const s = supa();
  const { data: cats } = await s.from("categories").select("*");
  let q = s.from("products").select("*, categories(name)").order("name");
  if (searchParams.q) q = q.ilike("name", `%${searchParams.q.replace(/[%,]/g, "")}%`);
  if (searchParams.cat) q = q.eq("category_id", Number(searchParams.cat));
  const { data: products } = await q;
  return (
    <div className="space-y-4">
      <form className="flex gap-2">
        <input name="q" defaultValue={searchParams.q} className="input" placeholder="Cari produk" />
        <select name="cat" defaultValue={searchParams.cat} className="input max-w-48">
          <option value="">Semua kategori</option>{cats?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button className="btn">Cari</button>
      </form>
      {!products?.length && <p>Belum ada produk yang cocok.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products?.map((p: any) => (
          <div key={p.id} className="card space-y-2">
            {p.image_url && <img src={p.image_url} alt={p.name} className="h-40 w-full rounded object-cover" />}
            <h2 className="font-bold">{p.name}</h2><p className="text-sm">{p.categories?.name}</p>
            <p className="text-sm">{p.description}</p>
            <p className="font-semibold">{rupiah(p.price)} <span className="text-sm font-normal">· stok {p.stock}</span></p>
            <AddToCart p={p} />
          </div>))}
      </div>
    </div>
  );
}
