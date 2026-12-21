"use client";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, FileDown, FileImage, Printer } from "lucide-react";
import type { Aset } from "@/lib/api";
import { alamatBawaan, gambarLabel, muatLogo, unduhPdf, unduhPng, UKURAN_MM, type JenisLabel, type Orientasi } from "@/lib/label";

export type { JenisLabel };

/** Pratinjau + cetak/unduh label. Satu label = satu halaman 30×45 mm (potret) atau 45×30 mm (lanskap). */
export default function LabelCetak({ daftar, jenis, tutup }: { daftar: Aset[]; jenis: JenisLabel; tutup: () => void }) {
  const [o, setO] = useState<Orientasi>("portrait");
  const [logo, setLogo] = useState<HTMLImageElement | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [alamat, setAlamat] = useState("");
  useEffect(() => { setAlamat(localStorage.getItem("fins_alamat_qr") || alamatBawaan()); }, []);
  const ubahAlamat = (v: string) => { setAlamat(v); localStorage.setItem("fins_alamat_qr", v); };
  const alamatBersih = alamat.trim().replace(/\/+$/, "") || alamatBawaan();
  useEffect(() => { muatLogo().then(setLogo); }, []);
  const [w, h] = UKURAN_MM[o];
  const gambar = useMemo(() => (logo === undefined || !alamat ? [] : daftar.map((a) => gambarLabel(a, jenis, o, logo, alamatBersih).toDataURL("image/png"))), [daftar, jenis, o, logo, alamat, alamatBersih]);
  const jalan = async (f: typeof unduhPng) => { setBusy(true); try { await f(daftar, jenis, o, logo ?? null, alamatBersih); } finally { setBusy(false); } };

  return (
    <div className="p-4 print:p-0">
      <style>{`@media print {
        @page { size: ${w}mm ${h}mm; margin: 0; }
        html, body { margin: 0; padding: 0; background: #fff; }
        .lbl-wrap { display: block !important; }
        .lbl { border: 0 !important; break-after: page; page-break-after: always; }
        .lbl:last-child { break-after: auto; page-break-after: auto; }
      }`}</style>
      <div className="no-print mb-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn" onClick={tutup}><ArrowLeft size={16} /> Kembali</button>
          <div className="inline-flex overflow-hidden rounded-lg border border-slate-300 bg-white text-sm font-semibold" role="group" aria-label="Orientasi">
            {(["portrait", "landscape"] as const).map((x) => (
              <button key={x} onClick={() => setO(x)} className={`px-3 py-2 ${o === x ? "bg-blue-600 text-white" : "hover:bg-slate-100"}`}>
                {x === "portrait" ? "Portrait 30 × 45" : "Landscape 45 × 30"}
              </button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={() => window.print()}><Printer size={16} /> Cetak</button>
          <button className="btn" disabled={busy || logo === undefined} onClick={() => jalan(unduhPng)}><FileImage size={16} /> Unduh PNG{daftar.length > 1 ? " (zip)" : ""}</button>
          <button className="btn" disabled={busy || logo === undefined} onClick={() => jalan(unduhPdf)}><FileDown size={16} /> Unduh PDF</button>
        </div>
        {jenis === "qr" && (
          <label className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium">Alamat situs di QR</span>
            <input className="inp max-w-sm" value={alamat} onChange={(e) => ubahAlamat(e.target.value)} placeholder="https://fins.contoh.com" />
            <span className="text-slate-500">QR akan membuka <code>{alamatBersih}/aset/&lt;ID&gt;</code></span>
          </label>
        )}
        <p className="text-sm text-slate-500">
          {daftar.length} label {jenis === "qr" ? "QR code" : "barcode"}, tiap label 1 halaman {w} × {h} mm, resolusi 203 dpi (Clabel CT221B).
          Saat mencetak pilih kertas {w} × {h} mm, margin tanpa, skala 100%.{logo === null && " Logo Indekstat tidak ditemukan (public/logo-indekstat.png)."}
        </p>
      </div>
      <div className="lbl-wrap" style={{ display: "flex", flexWrap: "wrap", gap: "2mm" }}>
        {gambar.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={daftar[i].kode} src={src} alt={daftar[i].kode} className="lbl" style={{ width: `${w}mm`, height: `${h}mm`, border: "1px solid #94a3b8", background: "#fff", imageRendering: "pixelated", display: "block" }} />
        ))}
      </div>
    </div>
  );
}
