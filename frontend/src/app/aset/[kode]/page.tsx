"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { MapPin, Tag, User, Calendar, Info } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { ALAMAT_RESMI } from "@/lib/label";
import { api, tampilTeks, type AsetPublik } from "@/lib/api";

const WARNA: Record<string, string> = { baik: "bg-emerald-100 text-emerald-800", "rusak ringan": "bg-amber-100 text-amber-800", "rusak berat": "bg-red-100 text-red-800" };

/** Halaman tujuan QR code: terbuka tanpa login. */
export default function HalamanAset() {
  const { kode } = useParams<{ kode: string }>();
  const [a, setA] = useState<AsetPublik | null>(null); const [err, setErr] = useState("");
  useEffect(() => {
    // QR lama / alamat dengan port atau IP: arahkan ke alamat resmi (tidak berlaku saat pengembangan di localhost)
    const resmi = new URL(ALAMAT_RESMI);
    if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.host !== resmi.host) {
      location.replace(`${ALAMAT_RESMI}/aset/${encodeURIComponent(kode)}`); return;
    }
    api<AsetPublik>(`/publik/aset/${kode}/`, {}, false).then(setA).catch((e) => setErr(e.status === 404 ? "Aset dengan ID ini tidak ditemukan." : e.message));
  }, [kode]);

  const baris: [React.ReactNode, string, string | number | null | undefined][] = a ? [
    [<Tag key="k" size={16} />, "Kategori", a.kategori], [<MapPin key="l" size={16} />, "Lokasi", a.lokasi],
    [<User key="p" size={16} />, "PIC", a.pic], [<Calendar key="t" size={16} />, a.tanggal_penerimaan ? "Diterima" : "Tahun perolehan", a.tanggal_penerimaan ?? a.tahun_perolehan],
    [<Info key="i" size={16} />, "Keterangan", a.keterangan],
  ] : [];
  return (
    <main className="mx-auto min-h-screen max-w-md p-4">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-600"><LogoMark size={26} /> Fins · Info Aset</div>
      {err && <p className="rounded-xl bg-red-50 p-4 text-red-700">{err}</p>}
      {!a && !err && <p className="text-slate-500">Memuat…</p>}
      {a && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="font-mono text-xs text-slate-500">{a.kode}</p>
          <h1 className="mt-1 text-2xl font-bold leading-tight">{tampilTeks(a.nama)}</h1>
          <span className={`mt-2 inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${WARNA[a.kondisi] ?? "bg-slate-100 text-slate-600"}`}>
            Kondisi: {a.kondisi ? tampilTeks(a.kondisi) : "belum dicek"}
          </span>
          <dl className="mt-4 divide-y divide-slate-100">
            {baris.filter(([, , v]) => v).map(([ic, l, v]) => (
              <div key={l} className="flex items-start gap-3 py-2.5"><span className="mt-0.5 text-slate-400">{ic}</span>
                <div><dt className="text-xs text-slate-500">{l}</dt><dd className="font-medium">{typeof v === "string" ? tampilTeks(v) : v}</dd></div></div>
            ))}
          </dl>
        </div>
      )}
    </main>
  );
}
