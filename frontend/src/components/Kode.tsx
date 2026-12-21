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

/** Barcode tanpa teks yang memenuhi kotaknya (lebar/tinggi mengikuti induk) — dipakai untuk label berukuran tetap. */
export function BarcodePenuh({ kode }: { kode: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    JsBarcode(el, kode, { format: "CODE128", displayValue: false, margin: 0, width: 2, height: 60 });
    const w = el.getAttribute("width"), h = el.getAttribute("height");
    el.setAttribute("viewBox", `0 0 ${parseFloat(w || "0")} ${parseFloat(h || "0")}`);
    el.removeAttribute("width"); el.removeAttribute("height");
    el.setAttribute("preserveAspectRatio", "none");
  }, [kode]);
  return <svg ref={ref} style={{ width: "100%", height: "100%", display: "block" }} />;
}
