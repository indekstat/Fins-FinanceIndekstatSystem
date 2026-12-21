# Fins — Finance Indekstat System

Sistem inventarisasi aset perusahaan (konsep: `Konsep-Sistem.md`). Admin tunggal, tiap aset punya barcode dan QR code dari ID aset (Nomor Inventaris); memindai QR membuka halaman informasi aset.

Stack mengikuti Aplikasi-Peta-Potensi (database diganti SQLite): Django 4.2 + DRF + JWT + SQLite, Next.js 16 + Tailwind 4, Docker Compose.

## Menjalankan
```
docker compose up --build
```
- Aplikasi: http://localhost:1317 (login → `/dashboard`)
- API: http://localhost:7041/api/
- Admin awal: `admin` / `admin123`. Ganti lewat env `ADMIN_USERNAME`, `ADMIN_PASSWORD` (juga `SECRET_KEY`) sebelum dipakai sungguhan; menjalankan ulang menyamakan sandi dengan env.
- Database: berkas SQLite di volume Docker `fins_data` (`/data/db.sqlite3`), jadi data awet saat container dibangun ulang.
- Saat pertama jalan, 195 aset dari tab "Inventarisasi" diimpor otomatis (hanya bila tabel masih kosong).

Tanpa Docker: `cd backend && pip install -r requirements.txt && python manage.py migrate && python manage.py buat_admin && python manage.py import_aset && python manage.py runserver 7041`, lalu `cd frontend && npm install --legacy-peer-deps && API_URL=http://localhost:7041 npm run dev`.

## Fitur
| Halaman | Akses | Isi |
|---|---|---|
| `/login` | — | masuk admin |
| `/dashboard` | admin | daftar aset, cari/filter lokasi-kategori-kondisi, tambah/ubah/hapus, QR + barcode per aset, cetak label massal |
| `/aset/<ID aset>` | publik | tujuan QR code: nama, kategori, lokasi/PIC, tahun, kondisi, keterangan (tanpa nomor seri) |

- ID aset kosong saat tambah → dibuat otomatis `INV-<kategori>-<lokasi>-<urutan per lokasi>` (mis. `INV-FUR-LB-042`).
- QR berisi `https://fins.indekstat.com/aset/<ID>` (alamat resmi; ubah lewat env `APP_URL`, atau lewat kolom "Alamat situs di QR" di layar cetak). Membuka `/aset/<ID>` dari alamat lain (IP/port) otomatis dialihkan ke alamat resmi. Alamat itu harus diarahkan (DNS + reverse proxy) ke port 1317.
- Memperbarui data dari Excel: `python scripts/konversi_excel.py` (menulis `backend/api/data/aset.json`), lalu `python manage.py import_aset`.

## Catatan data
Nomor inventaris laptop di Excel memuat nomor seri dan spasi (`INV-14-dy0064TU-AMMY -029`); spasi dibuang saat impor, polanya dibiarkan. Nomor seri `C02FM06BQ05H` muncul di dua laptop (ALI dan FLA) — perlu dicek.
