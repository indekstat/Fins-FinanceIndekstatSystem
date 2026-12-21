"use client";
import { ArrowLeft, Printer } from "lucide-react";
import { Barcode, Qr } from "./Kode";
import { tampilTeks, type Aset } from "@/lib/api";

/** Lembar label siap cetak (QR + barcode + ID). Mengganti seluruh halaman agar hasil cetaknya bersih. */
export default function LabelCetak({ daftar, tutup }: { daftar: Aset[]; tutup: () => void }) {
  return (
    <div className="p-4">
      <div className="no-print mb-4 flex items-center gap-3">
        <button className="btn" onClick={tutup}><ArrowLeft size={16} /> Kembali</button>
        <button className="btn btn-primary" onClick={() => window.print()}><Printer size={16} /> Cetak</button>
        <span className="text-sm text-slate-500">{daftar.length} label · tempel di aset, pindai QR untuk melihat informasinya</span>
      </div>
      <div className="grid grid-cols-2 gap-2 print:gap-1.5 md:grid-cols-3">
        {daftar.map((a) => (
          <div key={a.kode} className="break-inside-avoid rounded border border-slate-400 bg-white p-2 flex gap-2 items-center">
            <Qr kode={a.kode} size={84} />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold leading-tight truncate">{tampilTeks(a.nama)}</div>
              <div className="text-[9px] text-slate-600 truncate">{a.lokasi || a.pic}</div>
              <div className="mt-1"><Barcode kode={a.kode} height={30} /></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
