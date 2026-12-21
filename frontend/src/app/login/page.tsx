"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { api, setToken } from "@/lib/api";

export default function Login() {
  const router = useRouter();
  const [u, setU] = useState(""); const [p, setP] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function masuk(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try {
      const r = await api<{ access: string }>("/auth/login/", { method: "POST", body: JSON.stringify({ username: u, password: p }) }, false);
      setToken(r.access); router.replace("/dashboard");
    } catch { setErr("Username atau password salah"); } finally { setBusy(false); }
  }
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form onSubmit={masuk} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <Logo size={56} sub={false} />
          <p className="text-sm text-slate-500">Finance Indekstat System · Inventarisasi Aset</p>
        </div>
        <input className="inp" placeholder="Username" value={u} onChange={(e) => setU(e.target.value)} autoFocus />
        <input className="inp" type="password" placeholder="Password" value={p} onChange={(e) => setP(e.target.value)} />
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button className="btn btn-primary w-full justify-center" disabled={busy || !u || !p}>{busy ? "Masuk…" : "Masuk"}</button>
      </form>
    </main>
  );
}
