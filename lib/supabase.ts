import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
// Klien sesi pengguna (server)
export function supa() {
  const c = cookies();
  return createServerClient(URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => c.getAll(),
      setAll: (list) => { try { list.forEach(({ name, value, options }) => c.set(name, value, options)); } catch {} },
    },
  });
}
// Klien service role: HANYA dipakai di server setelah pengecekan role
export const admin = () => createClient(URL, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
