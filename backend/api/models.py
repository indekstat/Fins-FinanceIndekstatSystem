from django.db import models


class Aset(models.Model):
    # kode = ID aset (Nomor Inventaris), mis. INV-FUR-LB-001; inilah isi barcode/QR code.
    kode = models.CharField(max_length=80, unique=True)
    nama = models.CharField(max_length=200)
    kategori = models.CharField(max_length=60, blank=True)
    kode_kategori = models.CharField(max_length=20, blank=True)
    lokasi = models.CharField(max_length=80, blank=True)
    kode_lokasi = models.CharField(max_length=20, blank=True)
    pic = models.CharField('penanggung jawab', max_length=80, blank=True)
    nomor_seri = models.CharField(max_length=80, blank=True)
    tahun_perolehan = models.PositiveSmallIntegerField(null=True, blank=True)
    tanggal_penerimaan = models.DateField(null=True, blank=True)
    kondisi = models.CharField(max_length=40, blank=True)
    keterangan = models.TextField(blank=True)
    dibuat = models.DateTimeField(auto_now_add=True)
    diubah = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['kode']
        verbose_name_plural = 'aset'

    def __str__(self):
        return f'{self.kode} {self.nama}'
