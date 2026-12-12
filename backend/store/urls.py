from django.urls import path
from .views import (
    HomePageDataView, ProductListView, CheckoutMpesaView,
    MpesaCallbackView, SimulateMpesaConfirmView, OrderStatusView,
    OrderLookupListView, SubscribeView
)

urlpatterns = [
    path('home/', HomePageDataView.as_view(), name='home-data'),
    path('products/', ProductListView.as_view(), name='product-list'),
    path('orders/checkout/', CheckoutMpesaView.as_view(), name='checkout-mpesa'),
    path('orders/<str:order_number>/status/', OrderStatusView.as_view(), name='order-status'),
    path('orders/<str:order_number>/simulate-pay/', SimulateMpesaConfirmView.as_view(), name='simulate-pay'),
    path('orders/', OrderLookupListView.as_view(), name='order-lookup'),
    path('mpesa/callback/', MpesaCallbackView.as_view(), name='mpesa-callback'),
    path('subscribe/', SubscribeView.as_view(), name='subscribe'),
]