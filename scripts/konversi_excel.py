"""Ubah tab 'Inventarisasi' di Sheet Asset.xlsx menjadi backend/api/data/aset.json.
Tab itu berisi 10 tabel berdampingan (satu per lokasi + laptop); nilai rumus dibaca dari cache Excel.
Pemakaian: python scripts/konversi_excel.py   (butuh openpyxl, hanya untuk pengembang)"""
import json, os, re, datetime, collections
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
wb = openpyxl.load_workbook(os.path.join(ROOT, 'Sheet Asset.xlsx'), read_only=True, data_only=True)
rows = [list(r) + [None] * 120 for r in wb['Inventarisasi'].iter_rows(values_only=True)]
hdr = rows[2]
starts = [i for i, h in enumerate(hdr) if h == 'No']


def s(v):
    return re.sub(r'\s+', ' ', str(v)).strip() if v not in (None, '') else ''


def tahun(v):
    return int(v) if isinstance(v, (int, float)) and 1990 < v < 2100 else None


out, dobel = [], collections.Counter()
for st in starts:
    laptop = hdr[st + 3] == 'PIC'
    for r in rows[3:]:
        c = r[st:st + 10]
        if not c[2] or not c[1]:
            continue
        kode = re.sub(r'\s+', '', str(c[1]))          # "INV-..-AMMY -029" -> tanpa spasi
        tgl = c[7].date().isoformat() if isinstance(c[7], datetime.datetime) else None
        d = dict(kode=kode, nama=s(c[2]), kondisi=s(c[9]).lower(), keterangan=s(c[8]))
        if laptop:
            d.update(kategori='Laptop', kode_kategori='LTP', lokasi='Dibawa PIC', kode_lokasi='', pic=s(c[3]).upper(),
                     nomor_seri=s(c[5]), tanggal_penerimaan=tgl, tahun_perolehan=int(tgl[:4]) if tgl else None)
            d['keterangan'] = '' if d['keterangan'].lower() == 'dibawa' else d['keterangan']
        else:
            d.update(kategori=s(c[5]).title(), kode_kategori=s(c[6]), lokasi=s(c[3]).title(), kode_lokasi=s(c[4]),
                     pic='', nomor_seri='', tanggal_penerimaan=None, tahun_perolehan=tahun(c[7]))
        dobel[kode] += 1
        out.append(d)
d = [k for k, n in dobel.items() if n > 1]
assert not d, f'kode ganda: {d}'
p = os.path.join(ROOT, 'backend', 'api', 'data', 'aset.json')
json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'aset ->', p)
print(collections.Counter(a['lokasi'] for a in out))
