FROM python:3.12-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000

# Migrasi, buat admin tunggal dari env, impor data aset awal (hanya bila tabel masih kosong), lalu jalankan server.
CMD python manage.py migrate && python manage.py buat_admin && (python manage.py import_aset --bila-kosong || echo "PERINGATAN: impor aset gagal") && python manage.py runserver 0.0.0.0:8000
