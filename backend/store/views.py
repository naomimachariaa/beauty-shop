import uuid
from decimal import Decimal
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.generics import ListAPIView
from rest_framework.response import Response
from rest_framework import status

from .models import (
    Category, Product, Order, OrderItem, MpesaTransaction,
    Testimonial, BlogPost, FAQ
)
from .serializers import (
    CategorySerializer, ProductSerializer, OrderSerializer, CheckoutSerializer,
    TestimonialSerializer, BlogPostSerializer, FAQSerializer, NewsletterSerializer
)
from .mpesa import normalize_kenyan_phone, initiate_stk_push


class HomePageDataView(APIView):
    def get(self, request):
        return Response({
            "categories": CategorySerializer(Category.objects.all(), many=True).data,
            "bestsellers": ProductSerializer(Product.objects.filter(is_bestseller=True)[:8], many=True).data,
            "deals_of_day": ProductSerializer(Product.objects.filter(is_deal_of_day=True)[:2], many=True).data,
            "new_arrivals": ProductSerializer(Product.objects.filter(is_new_arrival=True)[:6], many=True).data,
            "testimonials": TestimonialSerializer(Testimonial.objects.all()[:5], many=True).data,
            "blogs": BlogPostSerializer(BlogPost.objects.all()[:3], many=True).data,
            "faqs": FAQSerializer(FAQ.objects.all(), many=True).data,
        })


class ProductListView(ListAPIView):
    serializer_class = ProductSerializer

    def get_queryset(self):
        queryset = Product.objects.select_related('category').all()
        category = self.request.query_params.get('category')
        search = self.request.query_params.get('search')
        if category and category.lower() != 'all':
            queryset = queryset.filter(category__name__iexact=category)
        if search:
            queryset = queryset.filter(name__icontains=search)
        return queryset


class CheckoutMpesaView(APIView):
    @transaction.atomic
    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        try:
            normalized_phone = normalize_kenyan_phone(data['phone_number'])
        except ValueError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

        total_amount = Decimal('0.00')
        validated_items = []

        for item in data['items']:
            product = get_object_or_404(Product, id=item['product_id'])
            if product.stock < item['quantity']:
                return Response(
                    {"error": f"Only {product.stock} units left for {product.name}."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            line_cost = product.price * item['quantity']
            total_amount += line_cost
            validated_items.append((product, item['quantity'], product.price))

        order = Order.objects.create(
            customer_name=data['customer_name'],
            phone_number=normalized_phone,
            delivery_location=data['delivery_location'],
            total_amount=total_amount,
            status='PENDING_PAYMENT',
        )

        for product, qty, unit_price in validated_items:
            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=qty,
                unit_price=unit_price,
            )

        try:
            stk_res = initiate_stk_push(
                phone_number=normalized_phone,
                amount=float(total_amount),
                account_reference=order.order_number,
                description="BeautyShop"
            )
        except Exception as exc:
            order.status = 'FAILED'
            order.save(update_fields=['status'])
            return Response(
                {"error": f"Failed to reach M-Pesa gateway: {str(exc)}"},
                status=status.HTTP_502_BAD_GATEWAY
            )

        checkout_id = stk_res.get('CheckoutRequestID', '')
        merchant_id = stk_res.get('MerchantRequestID', '')

        if stk_res.get('ResponseCode') != '0' or not checkout_id:
            order.status = 'FAILED'
            order.save(update_fields=['status'])
            return Response(
                {"error": stk_res.get('errorMessage') or stk_res.get('ResponseDescription', 'STK Push rejected.')},
                status=status.HTTP_400_BAD_REQUEST
            )

        order.checkout_request_id = checkout_id
        order.save(update_fields=['checkout_request_id'])

        MpesaTransaction.objects.create(
            order=order,
            merchant_request_id=merchant_id,
            checkout_request_id=checkout_id,
            phone_number=normalized_phone,
            amount=total_amount,
        )

        return Response({
            "message": stk_res.get("CustomerMessage", "Check your phone to enter your M-Pesa PIN."),
            "mode": stk_res.get("mode", "DARAJA"),
            "order": OrderSerializer(order).data,
        }, status=status.HTTP_201_CREATED)


class MpesaCallbackView(APIView):
    """Safaricom Daraja webhook endpoint."""
    def post(self, request):
        stk_callback = request.data.get('Body', {}).get('stkCallback', {})
        checkout_id = stk_callback.get('CheckoutRequestID')
        result_code = stk_callback.get('ResultCode')
        result_desc = stk_callback.get('ResultDesc', '')

        if not checkout_id:
            return Response({"ResultCode": 0, "ResultDesc": "Accepted"})

        tx = MpesaTransaction.objects.filter(checkout_request_id=checkout_id).first()
        if not tx:
            return Response({"ResultCode": 0, "ResultDesc": "Transaction not found"})

        tx.result_code = result_code
        tx.result_desc = result_desc

        if result_code == 0:
            items = stk_callback.get('CallbackMetadata', {}).get('Item', [])
            receipt = next((i.get('Value') for i in items if i.get('Name') == 'MpesaReceiptNumber'), '')
            tx.mpesa_receipt_number = str(receipt)
            tx.save()

            order = tx.order
            if order.status != 'PAID':
                order.status = 'PAID'
                order.mpesa_receipt = str(receipt)
                order.save(update_fields=['status', 'mpesa_receipt'])
                for item in order.items.select_related('product'):
                    item.product.stock = max(0, item.product.stock - item.quantity)
                    item.product.save(update_fields=['stock'])
        else:
            tx.save()
            order = tx.order
            order.status = 'FAILED'
            order.save(update_fields=['status'])

        return Response({"ResultCode": 0, "ResultDesc": "Callback processed successfully"})


class SimulateMpesaConfirmView(APIView):
    """Allows instant sandbox payment confirmation when testing locally without ngrok."""
    def post(self, request, order_number):
        order = get_object_or_404(Order, order_number=order_number)
        if order.status != 'PAID':
            receipt = f"SIM{uuid.uuid4().hex[:7].upper()}"
            order.status = 'PAID'
            order.mpesa_receipt = receipt
            order.save(update_fields=['status', 'mpesa_receipt'])
            for item in order.items.select_related('product'):
                item.product.stock = max(0, item.product.stock - item.quantity)
                item.product.save(update_fields=['stock'])
        return Response({"order": OrderSerializer(order).data})


class OrderStatusView(APIView):
    def get(self, request, order_number):
        order = get_object_or_404(Order, order_number=order_number)
        return Response(OrderSerializer(order).data)


class OrderLookupListView(ListAPIView):
    serializer_class = OrderSerializer

    def get_queryset(self):
        phone = self.request.query_params.get('phone', '')
        if not phone:
            return Order.objects.none()
        try:
            normalized = normalize_kenyan_phone(phone)
        except ValueError:
            normalized = phone
        return Order.objects.filter(phone_number=normalized).order_by('-created_at')


class SubscribeView(APIView):
    def post(self, request):
        serializer = NewsletterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Welcome to the Beauty Club! Check your inbox for 15% off."},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)