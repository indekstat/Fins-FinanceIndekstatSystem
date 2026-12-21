from django.db.models import Count, Q
from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.generics import RetrieveAPIView
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response

from .models import Aset
from .serializers import AsetPublikSerializer, AsetSerializer


class AsetViewSet(viewsets.ModelViewSet):
    """CRUD aset, hanya untuk admin. ?q= cari, ?lokasi= ?kategori= ?kondisi= filter (kondisi=kosong untuk yang belum diisi)."""
    queryset = Aset.objects.all()
    serializer_class = AsetSerializer
    permission_classes = [IsAdminUser]
    pagination_class = None

    def get_queryset(self):
        qs, p = super().get_queryset(), self.request.query_params
        if q := p.get('q', '').strip():
            qs = qs.filter(Q(kode__icontains=q) | Q(nama__icontains=q) | Q(pic__icontains=q) | Q(nomor_seri__icontains=q))
        for f in ('lokasi', 'kategori'):
            if p.get(f):
                qs = qs.filter(**{f: p[f]})
        if p.get('kondisi'):
            qs = qs.filter(kondisi='' if p['kondisi'] == 'kosong' else p['kondisi'])
        return qs


class AsetPublikView(RetrieveAPIView):
    """Halaman tujuan QR code: informasi aset berdasarkan kode, tanpa login."""
    queryset = Aset.objects.all()
    serializer_class = AsetPublikSerializer
    permission_classes = [AllowAny]
    lookup_field = 'kode'
    lookup_value_regex = '[^/]+'


@api_view(['GET'])
@permission_classes([IsAdminUser])
def ringkasan(request):
    def hitung(f):
        return list(Aset.objects.values(f).annotate(jumlah=Count('id')).order_by('-jumlah'))
    return Response({'total': Aset.objects.count(), 'lokasi': hitung('lokasi'), 'kategori': hitung('kategori'), 'kondisi': hitung('kondisi')})
