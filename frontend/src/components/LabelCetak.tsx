"use client";
import { ArrowLeft, Printer } from "lucide-react";
import { BarcodePenuh, Qr } from "./Kode";
import { tampilTeks, type Aset } from "@/lib/api";

// Ukuran tiap label: 30 mm × 45 mm (portrait). QR code dan barcode dicetak sebagai dua label terpisah.
const LABEL: React.CSSProperties = { width: "30mm", height: "45mm", boxSizing: "border-box", border: "0.2mm solid #94a3b8", background: "#fff", breakInside: "avoid", overflow: "hidden", position: "relative" };

function LabelQr({ a }: { a: Aset }) {
  return (
    <div style={{ ...LABEL, padding: "2mm", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ fontSize: "6pt", fontWeight: 700, lineHeight: 1.1, textAlign: "center", maxHeight: "7mm", overflow: "hidden" }}>{tampilTeks(a.nama)}</div>
      <div style={{ width: "24mm", height: "24mm" }}><Qr kode={a.kode} size={91} /></div>
      <div style={{ fontSize: "5.5pt", fontFamily: "monospace", textAlign: "center", wordBreak: "break-all", lineHeight: 1.1 }}>{a.kode}</div>
    </div>
  );
}

/** Barcode diputar 90° supaya garisnya memanjang di sisi 45 mm (lebih panjang → lebih mudah dipindai). */
function LabelBarcode({ a }: { a: Aset }) {
  return (
    <div style={LABEL}>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: "40mm", height: "24mm", transform: "translate(-50%,-50%) rotate(-90deg)", display: "flex", flexDirection: "column", gap: "1mm" }}>
        <div style={{ flex: 1, minHeight: 0 }}><BarcodePenuh kode={a.kode} /></div>
        <div style={{ fontSize: "6pt", fontFamily: "monospace", textAlign: "center", whiteSpace: "nowrap", lineHeight: 1 }}>{a.kode}</div>
      </div>
    </div>
  );
}

export default function LabelCetak({ daftar, tutup }: { daftar: Aset[]; tutup: () => void }) {
  return (
    <div className="p-4 print:p-0">
      <style>{`@media print { @page { size: A4; margin: 8mm; } }`}</style>
      <div className="no-print mb-4 flex flex-wrap items-center gap-3">
        <button className="btn" onClick={tutup}><ArrowLeft size={16} /> Kembali</button>
        <button className="btn btn-primary" onClick={() => window.print()}><Printer size={16} /> Cetak</button>
        <span className="text-sm text-slate-500">{daftar.length} aset → {daftar.length * 2} label 30 × 45 mm (QR code dan barcode terpisah). Saat mencetak, atur skala 100%.</span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "2mm" }}>
        {daftar.map((a) => (
          <div key={a.kode} style={{ display: "contents" }}>
            <LabelQr a={a} />
            <LabelBarcode a={a} />
          </div>
        ))}
      </div>
    </div>
  );
}
