from rest_framework import serializers
from .models import (
    Category, Product, Order, OrderItem,
    Testimonial, BlogPost, FAQ, NewsletterSubscriber
)


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'image_url', 'slug']


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    resolved_image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'category', 'category_name', 'name', 'price', 'old_price',
            'discount_badge', 'rating', 'stock', 'image_url', 'image_file',
            'resolved_image', 'is_bestseller', 'is_new_arrival',
            'is_deal_of_day', 'short_description'
        ]

    def get_resolved_image(self, obj):
        if obj.image_file:
            request = self.context.get('request')
            url = obj.image_file.url
            return request.build_absolute_uri(url) if request else f"http://127.0.0.1:8000{url}"
        return obj.image_url

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if data.get('resolved_image'):
            data['image_url'] = data['resolved_image']
        return data


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_name', 'quantity', 'unit_price']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'customer_name', 'phone_number',
            'delivery_location', 'total_amount', 'status',
            'mpesa_receipt', 'checkout_request_id', 'created_at', 'items'
        ]


class CheckoutItemInputSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)


class CheckoutSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=120)
    phone_number = serializers.CharField(max_length=20)
    delivery_location = serializers.CharField(max_length=255)
    items = CheckoutItemInputSerializer(many=True, allow_empty=False)


class TestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonial
        fields = ['id', 'client_name', 'role', 'avatar_url', 'quote', 'rating']


class BlogPostSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogPost
        fields = ['id', 'title', 'excerpt', 'image_url', 'published_date']


class FAQSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQ
        fields = ['id', 'question', 'answer']


class NewsletterSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsletterSubscriber
        fields = ['email']