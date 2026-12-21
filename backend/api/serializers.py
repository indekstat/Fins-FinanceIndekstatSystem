import re

from rest_framework import serializers

from .models import Aset


class AsetSerializer(serializers.ModelSerializer):
    class Meta:
        model = Aset
        fields = ['id', 'kode', 'nama', 'kategori', 'kode_kategori', 'lokasi', 'kode_lokasi', 'pic', 'nomor_seri',
                  'tahun_perolehan', 'tanggal_penerimaan', 'kondisi', 'keterangan', 'diubah']
        read_only_fields = ['id', 'diubah']
        extra_kwargs = {'kode': {'required': False, 'allow_blank': True}}   # kosong = dibuatkan otomatis

    def validate_kode(self, v):
        return ''.join(v.split())

    def create(self, d):
        if not d.get('kode'):
            d = self._lengkapi_kode(d)
        return super().create(d)

    @staticmethod
    def _lengkapi_kode(d):
        """INV-<kode kategori>-<kode lokasi>-<urutan 3 digit>, memakai kode yang sudah dipakai kategori/lokasi itu."""
        def kode_dari(field, kode_field, nilai):
            if d.get(kode_field):
                return d[kode_field].upper()
            ada = Aset.objects.filter(**{field: nilai}).exclude(**{kode_field: ''}).values_list(kode_field, flat=True).first()
            return ada or ''.join(w[0] for w in nilai.split())[:3].upper().ljust(2, 'X') if nilai else 'XX'
        kk, kl = kode_dari('kategori', 'kode_kategori', d.get('kategori', '')), kode_dari('lokasi', 'kode_lokasi', d.get('lokasi', ''))
        # urutan berjalan per lokasi (lintas kategori), sama seperti kolom No di Excel: FUR-LB-001 ... ELC-LB-041
        pola = rf'^INV-[A-Za-z0-9]+-{kl}-(\d+)$'
        urut = [int(m.group(1)) for k in Aset.objects.filter(kode__regex=pola).values_list('kode', flat=True) if (m := re.match(pola, k))]
        return {**d, 'kode_kategori': kk, 'kode_lokasi': kl, 'kode': f'INV-{kk}-{kl}-{max(urut, default=0) + 1:03d}'}


class AsetPublikSerializer(serializers.ModelSerializer):
    """Yang tampil saat QR code dipindai (tanpa login): tidak memuat nomor seri."""
    class Meta:
        model = Aset
        fields = ['kode', 'nama', 'kategori', 'lokasi', 'pic', 'tahun_perolehan', 'tanggal_penerimaan', 'kondisi', 'keterangan']
