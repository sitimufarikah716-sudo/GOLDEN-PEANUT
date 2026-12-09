import { admin } from "@/lib/supabase";
import OrdersTable from "@/components/OrdersTable";
export const dynamic = "force-dynamic";
export default async function Page() {
  const { data } = await admin().from("orders").select("*, profiles(full_name), order_items(*), payments(status,method)").order("created_at", { ascending: false });
  return <OrdersTable orders={data || []} />;
}
