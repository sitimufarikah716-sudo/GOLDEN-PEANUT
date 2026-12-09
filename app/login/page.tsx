"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { browserSupa } from "@/lib/supabase-browser";
export default function Login() {
  const r = useRouter(); const [err, setErr] = useState(""); const [msg, setMsg] = useState("");
  const [email, setEmail] = useState(""); const [pw, setPw] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    const s = browserSupa();
    const { data, error } = await s.auth.signInWithPassword({ email, password: pw });
    if (error) return setErr("Email atau password salah.");
    const { data: p } = await s.from("profiles").select("role").eq("id", data.user.id).single();
    r.push(p?.role === "admin" ? "/admin" : "/products"); r.refresh();
  }
  async function forgot() {
    if (!email) return setErr("Isi email dulu, lalu klik Lupa password.");
    const { error } = await browserSupa().auth.resetPasswordForEmail(email);
    setErr(""); setMsg(error ? "" : "Tautan pemulihan dikirim ke email Anda."); if (error) setErr(error.message);
  }
  return (
    <form onSubmit={submit} className="card mx-auto mt-10 max-w-sm space-y-3">
      <h1 className="text-2xl font-bold">Masuk</h1>
      <input className="input" type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="input" type="password" placeholder="Password" required value={pw} onChange={(e) => setPw(e.target.value)} />
      {err && <p className="text-red-700">{err}</p>}{msg && <p className="text-green-800">{msg}</p>}
      <button className="btn w-full">Masuk</button>
      <button type="button" onClick={forgot} className="text-sm underline">Lupa password</button>
      <p className="text-sm">Belum punya akun? <Link className="underline" href="/register">Daftar</Link></p>
    </form>
  );
}
