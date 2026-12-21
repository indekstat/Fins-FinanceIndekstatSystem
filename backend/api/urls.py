from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import views

router = DefaultRouter()
router.register('aset', views.AsetViewSet, basename='aset')

urlpatterns = [
    path('auth/login/', TokenObtainPairView.as_view()),
    path('auth/refresh/', TokenRefreshView.as_view()),
    path('ringkasan/', views.ringkasan),
    path('publik/aset/<str:kode>/', views.AsetPublikView.as_view()),
] + router.urls
