import QRCode from "qrcode";
import JsBarcode from "jsbarcode";
import { tampilTeks, type Aset } from "./api";

export type JenisLabel = "qr" | "barcode";
export type Orientasi = "portrait" | "landscape";

/** Alamat resmi situs, yang ditulis di QR code: env NEXT_PUBLIC_APP_URL, bila kosong fins.indekstat.com. Tanpa garis miring akhir. */
export const ALAMAT_RESMI = (process.env.NEXT_PUBLIC_APP_URL || "https://fins.indekstat.com").replace(/\/+$/, "");
export const alamatBawaan = () => ALAMAT_RESMI;

export const DPMM = 8;                                       // printer label 203 dpi ≈ 8 titik per mm
export const UKURAN_MM = { portrait: [30, 45], landscape: [45, 30] } as const;

export function muatLogo(src = "/logo-indekstat.png"): Promise<HTMLImageElement | null> {
  return new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
}

function teksMuat(c: CanvasRenderingContext2D, t: string, lebar: number, px: number, mono = false, tebal = true) {
  let s = px;
  for (; s > 9; s--) { c.font = `${tebal ? "bold " : ""}${s}px ${mono ? "monospace" : "Arial, sans-serif"}`; if (c.measureText(t).width <= lebar) break; }
}
/** Pecah ID di tanda "-" menjadi dua baris yang panjangnya paling seimbang (tanda "-" tetap di akhir baris pertama). */
export function duaBaris(t: string): [string, string] {
  let terbaik: [string, string] = [t, ""], selisih = Infinity;
  for (let i = 0; i < t.length; i++) if (t[i] === "-") {
    const a = t.slice(0, i + 1), b = t.slice(i + 1), d = Math.abs(a.length - b.length);
    if (b && d < selisih) { selisih = d; terbaik = [a, b]; }
  }
  return terbaik;
}

function kotakTeks(c: CanvasRenderingContext2D, t: string, x: number, y: number, lebar: number, px: number, mono: boolean, tengah = true) {
  teksMuat(c, t, lebar, px, mono);
  c.textAlign = tengah ? "center" : "left"; c.fillText(t, tengah ? x + lebar / 2 : x, y);
}

/** Satu label digambar langsung per titik printer (1 mm = 8 px), hitam-putih: hasilnya sama untuk cetak, PNG, dan PDF. */
export function gambarLabel(a: Aset, jenis: JenisLabel, o: Orientasi, logo: HTMLImageElement | null, alamat = alamatBawaan()): HTMLCanvasElement {
  if (o === "landscape") {                                    // landscape = tata letak portrait yang diputar 90° searah jarum jam, bukan ditata ulang
    const p = gambarLabel(a, jenis, "portrait", logo, alamat);
    const cv = document.createElement("canvas"); cv.width = p.height; cv.height = p.width;
    const c = cv.getContext("2d")!; c.imageSmoothingEnabled = false;
    c.translate(cv.width, 0); c.rotate(Math.PI / 2); c.drawImage(p, 0, 0);
    return cv;
  }
  const [wm, hm] = UKURAN_MM.portrait; const W = wm * DPMM, H = hm * DPMM, M = 8;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const c = cv.getContext("2d")!; c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = "#000"; c.textBaseline = "alphabetic";
  const land = false;

  // area isi: potret = seluruh lebar; lanskap QR = kolom kanan, barcode = seluruh lebar
  const kolomKiri = jenis === "qr" && land ? H : 0;           // lanskap + QR: QR di kiri berbentuk kotak
  const x0 = kolomKiri ? kolomKiri : M, lebar = W - x0 - M;
  let y = M;
  if (logo) {                                                 // logo Indekstat di atas, diubah ke hitam-putih untuk printer thermal
    const lh = land ? 30 : 36, lw = Math.min(lebar, Math.round((logo.width / logo.height) * lh)), lhh = Math.round((lw / logo.width) * logo.height);
    const t = document.createElement("canvas"); t.width = lw; t.height = lhh;
    const tc = t.getContext("2d")!; tc.fillStyle = "#fff"; tc.fillRect(0, 0, lw, lhh); tc.imageSmoothingQuality = "high"; tc.drawImage(logo, 0, 0, lw, lhh);
    const im = tc.getImageData(0, 0, lw, lhh), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; d[i] = d[i + 1] = d[i + 2] = g < 215 ? 0 : 255; d[i + 3] = 255; }
    tc.putImageData(im, 0, 0);
    c.drawImage(t, Math.round(x0 + (lebar - lw) / 2), y); y += lhh + 8;
  }
  kotakTeks(c, tampilTeks(a.nama), x0, y + 14, lebar, 18, false); y += 24;
  const idTinggi = 18;

  if (jenis === "qr") {
    const q = QRCode.create(`${alamat}/aset/${encodeURIComponent(a.kode)}`, { errorCorrectionLevel: "M" });
    const n = q.modules.size, total = n + 2;
    const ruang = land ? Math.min(H - 2 * M, 224) : Math.min(W - 2 * M, H - y - M - idTinggi - 6);
    const cell = Math.max(1, Math.floor(ruang / total)), px = cell * total;
    const qx = land ? Math.floor((kolomKiri - px) / 2) : Math.floor((W - px) / 2), qy = land ? Math.floor((H - px) / 2) : y;
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.modules.get(r, k)) c.fillRect(qx + (k + 1) * cell, qy + (r + 1) * cell, cell, cell);
    c.fillStyle = "#000";
    if (land) kotakTeks(c, a.kode, x0, H - M - 2, lebar, 16, true);
    else kotakTeks(c, a.kode, M, H - M - 2, W - 2 * M, 16, true);
  } else {
    const bc = document.createElement("canvas");              // 1 titik per modul: tajam di 203 dpi
    JsBarcode(bc, a.kode, { format: "CODE128", displayValue: false, margin: 0, width: 1, height: land ? 110 : 120, lineColor: "#000", background: "#fff" });
    c.imageSmoothingEnabled = false;
    const [b1, b2] = duaBaris(a.kode);                          // ID di bawah barcode: 2 baris, huruf lebih besar
    let fs = 30; c.font = `bold ${fs}px monospace`;
    while (fs > 12 && Math.max(c.measureText(b1).width, c.measureText(b2).width) > W - 2 * M) { fs--; c.font = `bold ${fs}px monospace`; }
    const idBlok = b2 ? fs * 2 + 6 : fs + 2;
    const sisaY = H - M - idBlok - 4 - y;
    if (bc.width <= W - 2 * M) {                              // muat mendatar
      const bh = Math.min(bc.height, sisaY);
      c.drawImage(bc, Math.floor((W - bc.width) / 2), y + Math.floor((sisaY - bh) / 2), bc.width, bh);
    } else {                                                  // terlalu panjang untuk lebar label: putar 90°
      c.save(); c.translate(W / 2, y + sisaY / 2); c.rotate(-Math.PI / 2);
      const sc = Math.min(1, sisaY / bc.width), bw = bc.width * sc, bh = Math.min(bc.height, W - 2 * M);
      c.drawImage(bc, -bw / 2, -bh / 2, bw, bh); c.restore();
    }
    c.fillStyle = "#000"; c.textAlign = "center";
    c.font = `bold ${fs}px monospace`;
    if (b2) { c.fillText(b1, W / 2, H - M - fs - 4); c.fillText(b2, W / 2, H - M - 2); } else c.fillText(b1, W / 2, H - M - 2);
  }
  return cv;
}

const unduh = (href: string, nama: string) => { const a = document.createElement("a"); a.href = href; a.download = nama; a.click(); };
const namaBerkas = (a: Aset, j: JenisLabel) => `${a.kode}-${j}`;

export async function unduhPng(daftar: Aset[], jenis: JenisLabel, o: Orientasi, logo: HTMLImageElement | null, alamat = alamatBawaan()) {
  if (daftar.length === 1) return unduh(gambarLabel(daftar[0], jenis, o, logo, alamat).toDataURL("image/png"), `${namaBerkas(daftar[0], jenis)}.png`);
  const { default: JSZip } = await import("jszip"); const z = new JSZip();
  daftar.forEach((a) => z.file(`${namaBerkas(a, jenis)}.png`, gambarLabel(a, jenis, o, logo, alamat).toDataURL("image/png").split(",")[1], { base64: true }));
  const url = URL.createObjectURL(await z.generateAsync({ type: "blob" })); unduh(url, `label-${jenis}-${o}.zip`); URL.revokeObjectURL(url);
}

/** PDF: satu halaman per label, ukuran halaman = ukuran label (30×45 atau 45×30 mm). */
export async function unduhPdf(daftar: Aset[], jenis: JenisLabel, o: Orientasi, logo: HTMLImageElement | null, alamat = alamatBawaan()) {
  const { jsPDF } = await import("jspdf"); const [w, h] = UKURAN_MM[o];
  const pdf = new jsPDF({ orientation: o, unit: "mm", format: [Math.min(w, h), Math.max(w, h)] });
  daftar.forEach((a, i) => { if (i) pdf.addPage([Math.min(w, h), Math.max(w, h)], o); pdf.addImage(gambarLabel(a, jenis, o, logo, alamat).toDataURL("image/png"), "PNG", 0, 0, w, h); });
  pdf.save(daftar.length === 1 ? `${namaBerkas(daftar[0], jenis)}.pdf` : `label-${jenis}-${o}.pdf`);
}
