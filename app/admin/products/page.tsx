import { admin } from "@/lib/supabase";
import ProductManager from "@/components/ProductManager";
export const dynamic = "force-dynamic";
export default async function Page() {
  const db = admin();
  const [{ data: p }, { data: c }] = await Promise.all([db.from("products").select("*").order("created_at", { ascending: false }), db.from("categories").select("*")]);
  return <ProductManager products={p || []} categories={c || []} />;
}
