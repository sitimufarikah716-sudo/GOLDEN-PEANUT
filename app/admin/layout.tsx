import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await requireAdmin())) redirect("/login");
  return (
    <div className="grid gap-6 md:grid-cols-[200px_1fr]">
      <aside className="card h-fit space-y-2">
        <Link className="block" href="/admin">Dashboard</Link>
        <Link className="block" href="/admin/products">Data Produk</Link>
        <Link className="block" href="/admin/orders">Data Pesanan</Link>
        <Link className="block" href="/admin/reports">Laporan Penjualan</Link>
      </aside>
      <section>{children}</section>
    </div>
  );
}
