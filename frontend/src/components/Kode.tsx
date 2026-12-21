"use client";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import JsBarcode from "jsbarcode";

/** QR code berisi alamat halaman aset; saat dipindai membuka /aset/<kode>. */
export function Qr({ kode, size = 160 }: { kode: string; size?: number }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    QRCode.toDataURL(`${window.location.origin}/aset/${encodeURIComponent(kode)}`, { width: size * 3, margin: 1, errorCorrectionLevel: "M" }).then(setSrc);
  }, [kode, size]);
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={`QR ${kode}`} width={size} height={size} /> : <div style={{ width: size, height: size }} />;
}

/** Barcode Code 128 dari ID aset. */
export function Barcode({ kode, height = 46 }: { kode: string; height?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (ref.current) JsBarcode(ref.current, kode, { format: "CODE128", displayValue: true, height, fontSize: 13, margin: 0, width: 1.6 });
  }, [kode, height]);
  return <svg ref={ref} className="max-w-full" />;
}

const DPMM = 8; // printer label 203 dpi ≈ 8 titik per mm

/** QR code untuk printer thermal 203 dpi: tiap modul = bilangan bulat titik printer (tidak blur), tepi tajam. maxMm = sisi terbesar yang boleh dipakai. */
export function QrCetak({ kode, maxMm = 26 }: { kode: string; maxMm?: number }) {
  const [d, setD] = useState<{ n: number; path: string } | null>(null);
  useEffect(() => {
    const q = QRCode.create(`${window.location.origin}/aset/${encodeURIComponent(kode)}`, { errorCorrectionLevel: "M" });
    const n = q.modules.size; let path = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.modules.get(r, c)) path += `M${c + 1} ${r + 1}h1v1h-1z`;
    setD({ n, path });
  }, [kode]);
  if (!d) return null;
  const total = d.n + 2;                                           // + zona sunyi 1 modul tiap sisi
  const cell = Math.max(1, Math.floor((maxMm * DPMM) / total));    // titik per modul
  const mm = (cell * total) / DPMM;
  return (
    <svg viewBox={`0 0 ${total} ${total}`} style={{ width: `${mm}mm`, height: `${mm}mm`, display: "block" }} shapeRendering="crispEdges" role="img" aria-label={`QR ${kode}`}>
      <path d={d.path} fill="#000" />
    </svg>
  );
}

/** Barcode Code 128 tanpa teks, 1 titik printer per modul (lebar bilangan bulat titik), tinggi heightMm. */
export function BarcodePenuh({ kode, heightMm = 14 }: { kode: string; heightMm?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    JsBarcode(el, kode, { format: "CODE128", displayValue: false, margin: 0, width: 1, height: 60, lineColor: "#000", background: "#fff" });
    const w = parseFloat(el.getAttribute("width") || "0");
    el.setAttribute("viewBox", `0 0 ${w} 60`);
    el.removeAttribute("width"); el.removeAttribute("height");
    el.setAttribute("preserveAspectRatio", "none");
    el.style.width = `${w / DPMM}mm`; el.style.height = `${heightMm}mm`;
  }, [kode, heightMm]);
  return <svg ref={ref} shapeRendering="crispEdges" style={{ display: "block" }} />;
}
