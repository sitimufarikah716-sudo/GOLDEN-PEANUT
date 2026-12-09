import { supa, admin } from "./supabase";
export async function currentUser() {
  const { data: { user } } = await supa().auth.getUser(); // getUser memvalidasi token ke server Supabase
  if (!user) return null;
  const { data } = await admin().from("profiles").select("*").eq("id", user.id).single();
  return data ? { ...data, email: user.email } : null;
}
export async function requireAdmin() {
  const u = await currentUser();
  return u && u.role === "admin" ? u : null;
}
export const rupiah = (n: number) => "Rp " + Number(n || 0).toLocaleString("id-ID");
