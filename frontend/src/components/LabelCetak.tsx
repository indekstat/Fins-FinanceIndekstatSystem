"use client";
import { ArrowLeft, Printer } from "lucide-react";
import { BarcodePenuh, QrCetak } from "./Kode";
import { tampilTeks, type Aset } from "@/lib/api";

// Ukuran tiap label: 30 mm × 45 mm (portrait). QR code dan barcode dicetak sebagai dua label terpisah.
const LABEL: React.CSSProperties = { width: "30mm", height: "45mm", boxSizing: "border-box", border: "0.2mm solid #000", background: "#fff", breakInside: "avoid", overflow: "hidden", position: "relative" };

function LabelQr({ a }: { a: Aset }) {
  return (
    <div className="lbl" style={{ ...LABEL, padding: "2mm", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ fontSize: "6pt", fontWeight: 700, lineHeight: 1.1, textAlign: "center", maxHeight: "7mm", overflow: "hidden" }}>{tampilTeks(a.nama)}</div>
      <QrCetak kode={a.kode} maxMm={26} />
      <div style={{ fontSize: "5.5pt", fontFamily: "monospace", fontWeight: 700, color: "#000", textAlign: "center", wordBreak: "break-all", lineHeight: 1.1 }}>{a.kode}</div>
    </div>
  );
}

/** Barcode diputar 90° supaya garisnya memanjang di sisi 45 mm (lebih panjang → lebih mudah dipindai). */
function LabelBarcode({ a }: { a: Aset }) {
  return (
    <div className="lbl" style={LABEL}>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: "40mm", height: "24mm", transform: "translate(-50%,-50%) rotate(-90deg)", display: "flex", flexDirection: "column", gap: "1mm" }}>
        <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><BarcodePenuh kode={a.kode} heightMm={16} /></div>
        <div style={{ fontSize: "6pt", fontFamily: "monospace", fontWeight: 700, color: "#000", textAlign: "center", whiteSpace: "nowrap", lineHeight: 1 }}>{a.kode}</div>
      </div>
    </div>
  );
}

export type JenisLabel = "qr" | "barcode";

/** Satu label = satu halaman cetak 30 × 45 mm (ukuran kertas diatur lewat @page), jadi cocok untuk printer label. */
export default function LabelCetak({ daftar, jenis, tutup }: { daftar: Aset[]; jenis: JenisLabel; tutup: () => void }) {
  return (
    <div className="p-4 print:p-0">
      <style>{`@media print {
        @page { size: 30mm 45mm; margin: 0; }
        html, body { margin: 0; padding: 0; background: #fff; }
        .lbl { border: 0 !important; break-after: page; page-break-after: always; }
        .lbl:last-child { break-after: auto; page-break-after: auto; }
        .lbl-wrap { display: block !important; }
      }`}</style>
      <div className="no-print mb-4 flex flex-wrap items-center gap-3">
        <button className="btn" onClick={tutup}><ArrowLeft size={16} /> Kembali</button>
        <button className="btn btn-primary" onClick={() => window.print()}><Printer size={16} /> Cetak</button>
        <span className="text-sm text-slate-500">{daftar.length} label {jenis === "qr" ? "QR code" : "barcode"}, tiap label 1 halaman 30 × 45 mm. Untuk printer thermal 203 dpi (Clabel CT221B): kertas 30 × 45 mm, margin tanpa, skala 100%.</span>
      </div>
      <div className="lbl-wrap" style={{ display: "flex", flexWrap: "wrap", gap: "2mm" }}>
        {daftar.map((a) => (jenis === "qr" ? <LabelQr key={a.kode} a={a} /> : <LabelBarcode key={a.kode} a={a} />))}
      </div>
    </div>
  );
}
