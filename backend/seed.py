import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'beauty_core.settings')
django.setup()

from store.models import Category, Product, Testimonial, BlogPost, FAQ, OrderItem

# Clear existing sample records cleanly
OrderItem.objects.all().delete()
Product.objects.all().delete()
Category.objects.all().delete()
Testimonial.objects.all().delete()
BlogPost.objects.all().delete()
FAQ.objects.all().delete()

cats = {
    "Skin Care": Category.objects.create(
        name="Skin Care", slug="skin-care",
        image_url="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=400&q=80"
    ),
    "Makeup": Category.objects.create(
        name="Makeup", slug="makeup",
        image_url="https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=400&q=80"
    ),
    "Hair Care": Category.objects.create(
        name="Hair Care", slug="hair-care",
        image_url="https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=400&q=80"
    ),
    "Fragrances": Category.objects.create(
        name="Fragrances", slug="fragrances",
        image_url="https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&q=80"
    ),
    "Nail Care": Category.objects.create(
        name="Nail Care", slug="nail-care",
        image_url="https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=400&q=80"
    ),
}

products = [
    ("SilkSculpt Serum", "Skin Care", 2450.00, 3100.00, "20% OFF", 4.9, 40, True, False, True,
     "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=500&q=80",
     "Deeply hydrating hyaluronic + niacinamide serum for glass-skin radiance."),
    ("Velvet Glow Foundation", "Makeup", 1850.00, 2300.00, "20% OFF", 4.8, 35, True, False, False,
     "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=500&q=80",
     "Breathable medium-to-full coverage liquid foundation with SPF 25."),
    ("Argan Elixir Hair Oil", "Hair Care", 2100.00, 2600.00, "20% OFF", 4.9, 50, True, False, True,
     "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=500&q=80",
     "Cold-pressed Moroccan argan oil for frizz control and mirror shine."),
    ("Velvet Rose Eau de Parfum", "Fragrances", 4200.00, 5250.00, "20% OFF", 4.7, 25, True, False, False,
     "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=500&q=80",
     "Warm damask rose, vanilla bean, and white cedarwood notes."),
    ("PureGlow Daily Cleanser", "Skin Care", 1650.00, 2050.00, "20% OFF", 4.8, 60, True, True, False,
     "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=500&q=80",
     "Gentle sulfate-free botanical gel cleanser that preserves moisture."),
    ("Radiant Eyes Palette", "Makeup", 2900.00, 3400.00, "15% OFF", 4.9, 30, False, True, False,
     "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=500&q=80",
     "12 warm bronze, champagne, and matte espresso eyeshadows."),
    ("Moisture Lock Night Cream", "Skin Care", 3200.00, 4000.00, "20% OFF", 4.9, 45, False, True, False,
     "https://images.unsplash.com/photo-1570194065650-d99fb4b8ccb0?auto=format&fit=crop&w=500&q=80",
     "Ceramide-rich overnight barrier repair cream."),
    ("Botanical Cuticle Serum", "Nail Care", 1200.00, 1500.00, "20% OFF", 4.7, 55, True, True, False,
     "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=500&q=80",
     "Vitamin E and jojoba oil blend for healthy, glossy nails."),
]

for name, cat_name, price, old_p, badge, rating, stock, best, new_arr, deal, img, desc in products:
    Product.objects.create(
        category=cats[cat_name], name=name, price=price, old_price=old_p,
        discount_badge=badge, rating=rating, stock=stock, is_bestseller=best,
        is_new_arrival=new_arr, is_deal_of_day=deal, image_url=img, short_description=desc
    )

Testimonial.objects.create(
    client_name="Leslie Alexander", role="Verified Buyer",
    avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    quote="The SilkSculpt Serum completely transformed my skin texture within two weeks. Clean ingredients and fast delivery!"
)
Testimonial.objects.create(
    client_name="Amara Okafor", role="Skincare Enthusiast",
    avatar_url="https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=200&q=80",
    quote="Love how gentle the PureGlow Cleanser is. No dryness at all, and M-Pesa checkout took seconds."
)

BlogPost.objects.create(
    title="5 Essential Steps for a Glowing Morning Routine",
    excerpt="Learn how to layer vitamin C, hyaluronic acid, and SPF for all-day hydration.",
    image_url="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=500&q=80"
)
BlogPost.objects.create(
    title="Top 10 Natural Ingredients for Healthy Hair",
    excerpt="Why cold-pressed argan, rosemary, and baobab oils restore shine without buildup.",
    image_url="https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=500&q=80"
)
BlogPost.objects.create(
    title="How to Build a Minimalist Makeup Bag",
    excerpt="Five multi-tasking essentials that take you from morning errands to evening dinners.",
    image_url="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=500&q=80"
)

FAQ.objects.create(
    question="What types of beauty products do you offer?",
    answer="We offer dermatologist-tested skincare, clean makeup, botanical hair care, fine fragrances, and nail care essentials."
)
FAQ.objects.create(
    question="Are your products cruelty-free and paraben-free?",
    answer="Yes! 100% of our catalog is cruelty-free, paraben-free, and formulated without harsh sulfates."
)
FAQ.objects.create(
    question="How does M-Pesa payment and delivery work?",
    answer="At checkout, enter your M-Pesa phone number to receive an instant STK push prompt. Once confirmed, orders in Nairobi arrive within 24 hours."
)
FAQ.objects.create(
    question="What is your return and exchange policy?",
    answer="Unopened items can be returned or exchanged within 14 days of delivery for a full refund."
)

print("Database seeded with KES products successfully!")