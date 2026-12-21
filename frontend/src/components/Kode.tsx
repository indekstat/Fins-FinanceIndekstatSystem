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
