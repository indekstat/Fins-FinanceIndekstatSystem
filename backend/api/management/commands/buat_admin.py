import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = 'Buat satu-satunya admin dari ADMIN_USERNAME / ADMIN_PASSWORD; bila sudah ada, sandinya disamakan dengan env.'

    def handle(self, *a, **o):
        U = get_user_model()
        nama, sandi = os.environ.get('ADMIN_USERNAME', 'admin'), os.environ.get('ADMIN_PASSWORD', 'admin123')
        u, baru = U.objects.get_or_create(username=nama, defaults={'is_staff': True, 'is_superuser': True})
        u.is_staff = u.is_superuser = True
        u.set_password(sandi)
        u.save()
        U.objects.exclude(pk=u.pk).update(is_staff=False, is_superuser=False)   # hanya satu admin
        self.stdout.write(f'admin "{nama}" {"dibuat" if baru else "diperbarui"}')
