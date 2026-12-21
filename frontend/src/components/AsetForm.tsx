"use client";
import { useState } from "react";
import { X } from "lucide-react";
import { api, type Aset } from "@/lib/api";

const KOSONG: Partial<Aset> = { kode: "", nama: "", kategori: "", lokasi: "", pic: "", nomor_seri: "", tahun_perolehan: null, tanggal_penerimaan: null, kondisi: "", keterangan: "" };

export default function AsetForm({ aset, lokasi, kategori, selesai, tutup }: {
  aset: Aset | null; lokasi: string[]; kategori: string[]; selesai: () => void; tutup: () => void;
}) {
  const [f, setF] = useState<Partial<Aset>>(aset ?? KOSONG);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k: keyof Aset, v: string) => setF((p) => ({ ...p, [k]: v === "" && (k === "tahun_perolehan" || k === "tanggal_penerimaan") ? null : k === "tahun_perolehan" ? Number(v) : v }));

  async function simpan(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try {
      await api(aset ? `/aset/${aset.id}/` : "/aset/", { method: aset ? "PUT" : "POST", body: JSON.stringify(f) });
      selesai();
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  }
  const F = ({ k, label, type = "text", list, hint }: { k: keyof Aset; label: string; type?: string; list?: string[]; hint?: string }) => (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-slate-700">{label}</span>
      <input className="inp" type={type} list={list ? `dl-${k}` : undefined} value={(f[k] as string | number | null) ?? ""} onChange={(e) => set(k, e.target.value)} />
      {list && <datalist id={`dl-${k}`}>{list.map((o) => <option key={o} value={o} />)}</datalist>}
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </label>
  );
  return (
    <div className="fixed inset-0 z-20 grid place-items-center bg-black/40 p-4 no-print">
      <form onSubmit={simpan} className="max-h-full w-full max-w-2xl overflow-auto rounded-xl bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{aset ? "Ubah aset" : "Tambah aset"}</h2>
          <button type="button" onClick={tutup} aria-label="Tutup"><X /></button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <F k="kode" label="ID aset (Nomor Inventaris)" hint={aset ? "Mengubah ID berarti QR/barcode lama tidak berlaku" : "Kosongkan agar dibuat otomatis"} />
          <F k="nama" label="Nama aset" />
          <F k="kategori" label="Kategori" list={kategori} />
          <F k="lokasi" label="Lokasi" list={lokasi} />
          <F k="pic" label="PIC (penanggung jawab)" />
          <F k="nomor_seri" label="Nomor seri" />
          <F k="tahun_perolehan" label="Tahun perolehan" type="number" />
          <F k="tanggal_penerimaan" label="Tanggal penerimaan" type="date" />
          <F k="kondisi" label="Kondisi" list={["baik", "rusak ringan", "rusak berat"]} />
          <F k="keterangan" label="Keterangan" />
        </div>
        {err && <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{err}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn" onClick={tutup}>Batal</button>
          <button className="btn btn-primary" disabled={busy || !f.nama}>{busy ? "Menyimpan…" : "Simpan"}</button>
        </div>
      </form>
    </div>
  );
}
