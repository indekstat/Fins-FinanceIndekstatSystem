export type Aset = {
  id: number; kode: string; nama: string; kategori: string; kode_kategori: string; lokasi: string; kode_lokasi: string;
  pic: string; nomor_seri: string; tahun_perolehan: number | null; tanggal_penerimaan: string | null;
  kondisi: string; keterangan: string; diubah?: string;
};
export type AsetPublik = Pick<Aset, "kode" | "nama" | "kategori" | "lokasi" | "pic" | "tahun_perolehan" | "tanggal_penerimaan" | "kondisi" | "keterangan">;

const KEY = "fins_token";
export const getToken = () => (typeof window === "undefined" ? null : localStorage.getItem(KEY));
export const setToken = (t: string | null) => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY));

export class ApiError extends Error {
  constructor(public status: number, msg: string) { super(msg); }
}

export async function api<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const t = getToken();
  if (auth && t) headers.Authorization = `Bearer ${t}`;
  const r = await fetch(`/api${path}`, { ...init, headers: { ...headers, ...(init.headers as object) } });
  if (r.status === 204) return undefined as T;
  const body = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = body?.detail || Object.entries(body || {}).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`).join("; ") || `Gagal (${r.status})`;
    throw new ApiError(r.status, msg);
  }
  return body as T;
}

export const tampilTeks = (s: string) => s.replace(/\b\p{L}/gu, (c) => c.toUpperCase());
export const urlAset = (kode: string) => `${window.location.origin}/aset/${encodeURIComponent(kode)}`;
