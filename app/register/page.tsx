"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { browserSupa } from "@/lib/supabase-browser";
export default function Register() {
  const r = useRouter(); const [err, setErr] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); const v = (k: string) => String(f.get(k) || "").trim();
    if (v("password").length < 8) return setErr("Password minimal 8 karakter.");
    if (v("password") !== v("confirm")) return setErr("Konfirmasi password tidak sama.");
    if (!/^[0-9+\-\s]{8,16}$/.test(v("phone"))) return setErr("Nomor telepon tidak valid.");
    const { error } = await browserSupa().auth.signUp({ email: v("email"), password: v("password"), options: { data: { full_name: v("name"), phone: v("phone") } } });
    if (error) return setErr(error.message);
    r.push("/login");
  }
  return (
    <form onSubmit={submit} className="card mx-auto mt-10 max-w-sm space-y-3">
      <h1 className="text-2xl font-bold">Daftar pelanggan</h1>
      <input name="name" className="input" placeholder="Nama lengkap" required />
      <input name="email" type="email" className="input" placeholder="Email" required />
      <input name="phone" className="input" placeholder="Nomor telepon" required />
      <input name="password" type="password" className="input" placeholder="Password" required />
      <input name="confirm" type="password" className="input" placeholder="Konfirmasi password" required />
      {err && <p className="text-red-700">{err}</p>}
      <button className="btn w-full">Buat akun</button>
    </form>
  );
}
