"""Seed default data for PARISBELLE: admin user, categories, sample products, ads, brand settings."""
import os
import uuid
from datetime import datetime, timezone
from auth_utils import hash_password, new_user_id


def _now_iso():
    return datetime.now(timezone.utc).isoformat()


async def seed_admin(db):
    email = os.environ.get("DEFAULT_ADMIN_EMAIL", "admin@parisbelle.com").lower()
    password = os.environ.get("DEFAULT_ADMIN_PASSWORD", "Admin@123")
    existing = await db.users.find_one({"email": email})
    if existing:
        if not existing.get("is_admin"):
            await db.users.update_one(
                {"user_id": existing["user_id"]}, {"$set": {"is_admin": True}}
            )
        return
    await db.users.insert_one(
        {
            "user_id": new_user_id(),
            "email": email,
            "name": "Admin",
            "password_hash": hash_password(password),
            "provider": "email",
            "is_admin": True,
            "phone": None,
            "phone_verified": False,
            "picture": None,
            "created_at": _now_iso(),
        }
    )


CATEGORIES = [
    ("niche", "عطور النيش", "Niche Perfumes", "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600"),
    ("new", "جديد المتجر", "New Arrivals", "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600"),
    ("men", "عطور رجالية", "Men's Perfumes", "https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=600"),
    ("women", "عطور نسائية", "Women's Perfumes", "https://images.unsplash.com/photo-1588405748880-12d1d2a59d75?w=600"),
    ("samples", "عينات العطور", "Samples", "https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=600"),
    ("sets", "عطور التقسيم", "Decant Sets", "https://images.unsplash.com/photo-1610461888750-10bfc601b874?w=600"),
    ("beauty", "مجموعات الجمال", "Beauty Sets", "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600"),
    ("vintage", "عطور قديمة ونادرة", "Vintage & Rare", "https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=600"),
    ("body", "عطور الجسم", "Body Sprays", "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600"),
    ("powder", "بودرة الجسم", "Body Powder", "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600"),
    ("kids", "عطور أطفال", "Kids Perfumes", "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=600"),
    ("alternatives", "بدائل العطور", "Alternatives", "https://images.unsplash.com/photo-1602928298849-325cec8771c0?w=600"),
]


async def seed_categories(db):
    if await db.categories.count_documents({}) > 0:
        return
    for i, (slug, ar, en, img) in enumerate(CATEGORIES):
        await db.categories.insert_one(
            {
                "id": str(uuid.uuid4()),
                "slug": slug,
                "name_ar": ar,
                "name_en": en,
                "image_url": img,
                "order": i,
                "created_at": _now_iso(),
            }
        )


PRODUCTS = [
    ("عطر المسك الفاخر", "Royal Musk Perfume", 224, 299, "niche", "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600", 124, 4.8, "featured"),
    ("عطر الورد الأبيض", "White Rose Perfume", 123, 189, "women", "https://images.unsplash.com/photo-1588405748880-12d1d2a59d75?w=600", 89, 4.7, "featured"),
    ("عطر العنبر الذهبي", "Golden Amber Perfume", 279, 349, "men", "https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=600", 156, 4.9, "featured"),
    ("عطر الياسمين الملكي", "Royal Jasmine", 181, 259, "women", "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600", 98, 4.6, "featured"),
    ("عطر الصيف المنعش", "Fresh Summer", 107, 179, "new", "https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=600", 67, 4.5, "featured"),
    ("عطر الليل الفاخر", "Luxury Night", 339, 399, "vintage", "https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=600", 201, 4.9, "featured"),
    ("عطر العنبر الملكي", "Royal Amber", 321, 459, "niche", "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600", 187, 4.8, "offer"),
    ("عطر المسك الأبيض", "White Musk", 153, 279, "women", "https://images.unsplash.com/photo-1588405748880-12d1d2a59d75?w=600", 134, 4.7, "offer"),
    ("عطر الورد الدمشقي", "Damascus Rose", 247, 329, "men", "https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=600", 156, 4.8, "offer"),
    ("عطر العود الفاخر", "Premium Oud", 389, 599, "niche", "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600", 245, 4.9, "offer"),
    ("عطر الياسمين العربي", "Arabian Jasmine", 125, 249, "women", "https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=600", 98, 4.6, "offer"),
    ("عطر الليل الذهبي", "Golden Night", 303, 379, "vintage", "https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=600", 167, 4.7, "offer"),
    ("عطر السحر الغامض", "Mystic Charm", 237, 329, "niche", "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600", 143, 4.6, "varied"),
    ("عطر الفضة النقية", "Pure Silver", 162, 249, "women", "https://images.unsplash.com/photo-1588405748880-12d1d2a59d75?w=600", 87, 4.5, "varied"),
    ("عطر اللؤلؤ النادر", "Rare Pearl", 327, 419, "men", "https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=600", 198, 4.8, "varied"),
    ("عطر الأمواج الزرقاء", "Blue Waves", 173, 289, "new", "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600", 112, 4.6, "varied"),
    ("باقة العود الشرقي", "Eastern Oud Bundle", 459, 699, "sets", "https://images.unsplash.com/photo-1610461888750-10bfc601b874?w=600", 75, 4.9, "bundle"),
    ("باقة الورد الفرنسي", "French Rose Bundle", 389, 549, "sets", "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600", 62, 4.8, "bundle"),
]


async def seed_products(db):
    if await db.products.count_documents({}) > 0:
        return
    for ar_name, en_name, price, original, cat_slug, img, reviews, rating, tag in PRODUCTS:
        cat = await db.categories.find_one({"slug": cat_slug})
        discount = int(round((1 - price / original) * 100)) if original > price else 0
        await db.products.insert_one(
            {
                "id": str(uuid.uuid4()),
                "name_ar": ar_name,
                "name_en": en_name,
                "description_ar": f"{ar_name} - عطر فاخر بمكونات عالمية ومميزة، يدوم لساعات طويلة برائحة آسرة.",
                "description_en": f"{en_name} - A luxury fragrance crafted from world-class ingredients, with long-lasting captivating notes.",
                "price": float(price),
                "original_price": float(original),
                "discount_pct": discount,
                "category_id": cat["id"] if cat else None,
                "category_slug": cat_slug,
                "image_url": img,
                "rating": rating,
                "reviews_count": reviews,
                "stock": 50,
                "featured": tag == "featured",
                "is_offer": tag == "offer",
                "is_bundle": tag == "bundle",
                "is_varied": tag == "varied",
                "created_at": _now_iso(),
            }
        )


ADS = [
    {
        "image_url": "https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=1600&h=600&fit=crop",
        "title_ar": "خصومات حصرية",
        "title_en": "Exclusive Offers",
        "subtitle_ar": "أفخم العطور العالمية والنيش",
        "subtitle_en": "Premium niche fragrances",
        "link": "/category/niche",
        "order": 0,
    },
    {
        "image_url": "https://images.unsplash.com/photo-1541643600914-78b084683601?w=1600&h=600&fit=crop",
        "title_ar": "جديدنا",
        "title_en": "New Arrivals",
        "subtitle_ar": "اكتشف أحدث الإصدارات الفاخرة",
        "subtitle_en": "Discover the latest luxury releases",
        "link": "/category/new",
        "order": 1,
    },
    {
        "image_url": "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=1600&h=600&fit=crop",
        "title_ar": "تصفح المجموعات",
        "title_en": "Browse Collections",
        "subtitle_ar": "باقات مختارة بعناية",
        "subtitle_en": "Carefully curated bundles",
        "link": "/category/sets",
        "order": 2,
    },
]


async def seed_ads(db):
    if await db.ads.count_documents({}) > 0:
        return
    for a in ADS:
        await db.ads.insert_one(
            {
                "id": str(uuid.uuid4()),
                **a,
                "active": True,
                "created_at": _now_iso(),
            }
        )


async def seed_brand(db):
    if await db.brand_settings.find_one({"id": "main"}):
        return
    await db.brand_settings.insert_one(
        {
            "id": "main",
            "brand_name": "PARISBELLE",
            "logo_url": None,
            "tagline_ar": "أفخم العطور العالمية والنيش",
            "tagline_en": "Luxury Fashion Boutique",
            "updated_at": _now_iso(),
        }
    )


PAYMENT_GATEWAYS = [
    {"name": "Visa", "icon_url": "https://cdn.jsdelivr.net/gh/aaronfagan/svg-credit-card-payment-icons/flat/visa.svg", "order": 0},
    {"name": "Mastercard", "icon_url": "https://cdn.jsdelivr.net/gh/aaronfagan/svg-credit-card-payment-icons/flat/mastercard.svg", "order": 1},
    {"name": "Apple Pay", "icon_url": "https://cdn.jsdelivr.net/gh/aaronfagan/svg-credit-card-payment-icons/flat/applepay.svg", "order": 2},
    {"name": "PayPal", "icon_url": "https://cdn.jsdelivr.net/gh/aaronfagan/svg-credit-card-payment-icons/flat/paypal.svg", "order": 3},
]


async def seed_payment_gateways(db):
    if await db.payment_gateways.count_documents({}) > 0:
        return
    for g in PAYMENT_GATEWAYS:
        await db.payment_gateways.insert_one(
            {
                "id": str(uuid.uuid4()),
                **g,
                "active": True,
                "created_at": _now_iso(),
            }
        )


async def run_all_seeds(db):
    await seed_admin(db)
    await seed_brand(db)
    await seed_categories(db)
    await seed_products(db)
    await seed_ads(db)
    await seed_payment_gateways(db)
