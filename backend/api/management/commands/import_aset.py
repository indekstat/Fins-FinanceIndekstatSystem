import json
from pathlib import Path

from django.core.management.base import BaseCommand

from api.models import Aset


class Command(BaseCommand):
    help = 'Impor aset awal dari api/data/aset.json (hasil scripts/konversi_excel.py).'

    def add_arguments(self, p):
        p.add_argument('--bila-kosong', action='store_true', help='lewati bila tabel aset sudah berisi')

    def handle(self, *a, bila_kosong=False, **o):
        if bila_kosong and Aset.objects.exists():
            return self.stdout.write('aset sudah ada, impor dilewati')
        data = json.loads((Path(__file__).resolve().parents[2] / 'data' / 'aset.json').read_text(encoding='utf-8'))
        for d in data:
            Aset.objects.update_or_create(kode=d.pop('kode'), defaults=d)
        self.stdout.write(f'{len(data)} aset diimpor')
