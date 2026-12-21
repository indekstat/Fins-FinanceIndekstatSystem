"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Barcode, LogOut, Pencil, Plus, QrCode, Search, Trash2 } from "lucide-react";
import { api, ApiError, getToken, setToken, tampilTeks, type Aset } from "@/lib/api";
import Logo from "@/components/Logo";
import AsetForm from "@/components/AsetForm";
import LabelCetak, { type JenisLabel } from "@/components/LabelCetak";

export default function Dashboard() {
  const router = useRouter();
  const [semua, setSemua] = useState<Aset[]>([]);
  const [muat, setMuat] = useState(true); const [err, setErr] = useState("");
  const [q, setQ] = useState(""); const [lokasi, setLokasi] = useState(""); const [kategori, setKategori] = useState(""); const [kondisi, setKondisi] = useState("");
  const [pilih, setPilih] = useState<Set<number>>(new Set());
  const [form, setForm] = useState<{ aset: Aset | null } | null>(null);
  const [label, setLabel] = useState<{ daftar: Aset[]; jenis: JenisLabel } | null>(null);

  const keluar = useCallback(() => { setToken(null); router.replace("/login"); }, [router]);
  const ambil = useCallback(async () => {
    try { setSemua(await api<Aset[]>("/aset/")); setErr(""); }
    catch (e) { if (e instanceof ApiError && e.status === 401) keluar(); else setErr((e as Error).message); }
    finally { setMuat(false); }
  }, [keluar]);
  useEffect(() => { if (!getToken()) router.replace("/login"); else ambil(); }, [ambil, router]);

  const uniq = (f: keyof Aset) => [...new Set(semua.map((a) => String(a[f] ?? "")).filter(Boolean))].sort();
  const lokasiList = useMemo(() => uniq("lokasi"), [semua]); // eslint-disable-line react-hooks/exhaustive-deps
  const kategoriList = useMemo(() => uniq("kategori"), [semua]); // eslint-disable-line react-hooks/exhaustive-deps

  const tampil = useMemo(() => {
    const k = q.trim().toLowerCase();
    return semua.filter((a) =>
      (!lokasi || a.lokasi === lokasi) && (!kategori || a.kategori === kategori) &&
      (!kondisi || (kondisi === "kosong" ? !a.kondisi : a.kondisi === kondisi)) &&
      (!k || [a.kode, a.nama, a.pic, a.nomor_seri].some((v) => v.toLowerCase().includes(k))));
  }, [semua, q, lokasi, kategori, kondisi]);

  async function hapus(a: Aset) {
    if (!confirm(`Hapus aset ${a.kode} (${a.nama})?`)) return;
    await api(`/aset/${a.id}/`, { method: "DELETE" }); ambil();
  }
  const toggle = (id: number) => setPilih((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const semuaTerpilih = tampil.length > 0 && tampil.every((a) => pilih.has(a.id));

  if (label) return <LabelCetak daftar={label.daftar} jenis={label.jenis} tutup={() => setLabel(null)} />;

  return (
    <div className="mx-auto max-w-7xl p-4 no-print">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Logo />
        <button className="btn" onClick={keluar}><LogOut size={16} /> Keluar</button>
      </header>

      <section className="mb-4 flex flex-wrap gap-2">
        <button onClick={() => { setLokasi(""); setKategori(""); setKondisi(""); }} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-left">
          <div className="text-2xl font-bold">{semua.length}</div><div className="text-xs text-slate-500">Total aset</div>
        </button>
        {lokasiList.map((l) => (
          <button key={l} onClick={() => setLokasi(lokasi === l ? "" : l)} className={`rounded-xl border px-4 py-2 text-left ${lokasi === l ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white"}`}>
            <div className="text-lg font-bold">{semua.filter((a) => a.lokasi === l).length}</div><div className="text-xs text-slate-500">{tampilTeks(l)}</div>
          </button>
        ))}
      </section>

      <section className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input className="inp pl-9" placeholder="Cari ID, nama, PIC, nomor seri…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="inp w-auto" value={kategori} onChange={(e) => setKategori(e.target.value)}><option value="">Semua kategori</option>{kategoriList.map((k) => <option key={k}>{k}</option>)}</select>
        <select className="inp w-auto" value={kondisi} onChange={(e) => setKondisi(e.target.value)}>
          <option value="">Semua kondisi</option><option value="baik">Baik</option><option value="rusak ringan">Rusak ringan</option><option value="rusak berat">Rusak berat</option><option value="kosong">Belum dicek</option>
        </select>
        <button className="btn" disabled={!pilih.size} onClick={() => setLabel({ daftar: semua.filter((a) => pilih.has(a.id)), jenis: "qr" })}><QrCode size={16} /> Cetak QR ({pilih.size})</button>
        <button className="btn" disabled={!pilih.size} onClick={() => setLabel({ daftar: semua.filter((a) => pilih.has(a.id)), jenis: "barcode" })}><Barcode size={16} /> Cetak barcode ({pilih.size})</button>
        <button className="btn btn-primary" onClick={() => setForm({ aset: null })}><Plus size={16} /> Tambah aset</button>
      </section>

      {err && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="w-10 p-3"><input type="checkbox" checked={semuaTerpilih} onChange={() => setPilih(semuaTerpilih ? new Set() : new Set(tampil.map((a) => a.id)))} aria-label="Pilih semua" /></th>
              <th className="p-3">ID aset</th><th className="p-3">Nama</th><th className="p-3">Kategori</th><th className="p-3">Lokasi / PIC</th><th className="p-3">Tahun</th><th className="p-3">Kondisi</th><th className="p-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {muat && <tr><td colSpan={8} className="p-6 text-center text-slate-500">Memuat…</td></tr>}
            {!muat && !tampil.length && <tr><td colSpan={8} className="p-6 text-center text-slate-500">Tidak ada aset</td></tr>}
            {tampil.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50">
                <td className="p-3"><input type="checkbox" checked={pilih.has(a.id)} onChange={() => toggle(a.id)} aria-label={`Pilih ${a.kode}`} /></td>
                <td className="p-3 font-mono text-xs">{a.kode}</td>
                <td className="p-3 font-medium">{tampilTeks(a.nama)}</td>
                <td className="p-3">{a.kategori}</td>
                <td className="p-3">{a.pic ? `${a.pic} (${a.lokasi})` : a.lokasi}</td>
                <td className="p-3">{a.tahun_perolehan ?? "–"}</td>
                <td className="p-3">{a.kondisi ? tampilTeks(a.kondisi) : <span className="text-slate-400">Belum dicek</span>}</td>
                <td className="p-3">
                  <div className="flex justify-end gap-1">
                    <button className="btn !p-1.5" title="Cetak QR code" onClick={() => setLabel({ daftar: [a], jenis: "qr" })}><QrCode size={15} /></button>
                    <button className="btn !p-1.5" title="Cetak barcode" onClick={() => setLabel({ daftar: [a], jenis: "barcode" })}><Barcode size={15} /></button>
                    <button className="btn !p-1.5" title="Ubah" onClick={() => setForm({ aset: a })}><Pencil size={15} /></button>
                    <button className="btn btn-danger !p-1.5" title="Hapus" onClick={() => hapus(a)}><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-slate-500">Menampilkan {tampil.length} dari {semua.length} aset</p>

      {form && <AsetForm aset={form.aset} lokasi={lokasiList} kategori={kategoriList} tutup={() => setForm(null)} selesai={() => { setForm(null); ambil(); }} />}
    </div>
  );
}
