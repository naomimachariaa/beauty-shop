from django.urls import path
from .views import (
    HomePageDataView, ProductListView, ProductDetailView, CheckoutMpesaView,
    MpesaCallbackView, SimulateMpesaConfirmView, OrderStatusView,
    SubscribeView, RegisterView, LoginView, StaffLoginView
)

urlpatterns = [
    path('home/', HomePageDataView.as_view(), name='home-data'),
    path('products/', ProductListView.as_view(), name='product-list'),
    path('products/<int:pk>/', ProductDetailView.as_view(), name='product-detail'),
    path('auth/register/', RegisterView.as_view(), name='auth-register'),
    path('auth/login/', LoginView.as_view(), name='auth-login'),
    path('auth/staff-login/', StaffLoginView.as_view(), name='auth-staff-login'),
    path('orders/checkout/', CheckoutMpesaView.as_view(), name='checkout-mpesa'),
    path('orders/<str:order_number>/status/', OrderStatusView.as_view(), name='order-status'),
    path('orders/<str:order_number>/simulate-pay/', SimulateMpesaConfirmView.as_view(), name='simulate-pay'),
    path('mpesa/callback/', MpesaCallbackView.as_view(), name='mpesa-callback'),
    path('subscribe/', SubscribeView.as_view(), name='subscribe'),
]