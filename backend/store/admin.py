from django.contrib import admin
from .models import (
    Category, Product, Order, OrderItem, MpesaTransaction,
    Testimonial, BlogPost, FAQ, NewsletterSubscriber
)


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'customer_name', 'phone_number', 'total_amount', 'status', 'mpesa_receipt', 'created_at')
    list_filter = ('status',)
    inlines = [OrderItemInline]


admin.site.register(Category)
admin.site.register(Product)
admin.site.register(MpesaTransaction)
admin.site.register(Testimonial)
admin.site.register(BlogPost)
admin.site.register(FAQ)
admin.site.register(NewsletterSubscriber)