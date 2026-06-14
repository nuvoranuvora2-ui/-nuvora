import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import ProductCard from "@/components/product/ProductCard";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Home() {
  const { lang, isRTL } = useApp();
  const navigate = useNavigate();
  const [ads, setAds] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [offers, setOffers] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [varied, setVaried] = useState([]);

  useEffect(() => {
    api.get("/ads").then(({ data }) => setAds(data)).catch(() => {});
    api.get("/categories").then(({ data }) => setCategories(data)).catch(() => {});
    api.get("/products?featured=true").then(({ data }) => setFeatured(data)).catch(() => {});
    api.get("/products?offer=true").then(({ data }) => setOffers(data)).catch(() => {});
    api.get("/products?bundle=true").then(({ data }) => setBundles(data)).catch(() => {});
    api.get("/products?varied=true").then(({ data }) => setVaried(data)).catch(() => {});
  }, []);

  return (
    <div className="bg-white">
      {/* Hero Carousel */}
      <HeroCarousel ads={ads} />

      {/* Categories grid */}
      <Section title={t(lang, "store_categories")}>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {categories.map((c) => (
            <button
              key={c.id}
              data-testid={`home-cat-${c.slug}`}
              onClick={() => navigate(`/category/${c.slug}`)}
              className="pb-card flex flex-col aspect-square overflow-hidden text-start"
            >
              <div className="flex-1 overflow-hidden bg-black/5">
                <img
                  src={c.image_url}
                  alt={c.name_ar}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="bg-white p-2 text-center border-t-2 border-black font-bold text-xs sm:text-sm">
                {lang === "ar" ? c.name_ar : c.name_en}
              </div>
            </button>
          ))}
        </div>
      </Section>

      {/* Summer Picks / Featured */}
      {featured.length > 0 && (
        <Section title={t(lang, "summer_picks")} viewAllLink="/category/new">
          <HorizontalScroll items={featured} />
        </Section>
      )}

      {/* Marquee strip */}
      <Marquee />

      {/* Current Offers */}
      {offers.length > 0 && (
        <Section title={t(lang, "current_offers")} viewAllLink="/category/all">
          <ProductGrid items={offers} />
        </Section>
      )}

      {/* Bundles */}
      {bundles.length > 0 && (
        <Section title={t(lang, "bundle_section")} viewAllLink="/category/sets">
          <ProductGrid items={bundles} />
        </Section>
      )}

      {/* Promo tiles */}
      <PromoTiles />

      {/* Varied Products */}
      {varied.length > 0 && (
        <Section title={t(lang, "varied_products")}>
          <ProductGrid items={varied} />
        </Section>
      )}
    </div>
  );
}

function Section({ title, viewAllLink, children }) {
  const { lang } = useApp();
  const navigate = useNavigate();
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="flex items-end justify-between mb-6 sm:mb-10 border-b-2 border-black pb-3">
        <h2 className="pb-display text-2xl sm:text-4xl font-bold tracking-tight">{title}</h2>
        {viewAllLink && (
          <button
            onClick={() => navigate(viewAllLink)}
            className="text-xs sm:text-sm font-bold tracking-widest hover:underline"
            data-testid={`section-view-all-${title}`}
          >
            {t(lang, "view_all")} →
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function ProductGrid({ items }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

function HorizontalScroll({ items }) {
  return (
    <div className="pb-scroll-x flex gap-4 pb-4">
      {items.map((p) => (
        <div key={p.id} className="w-[180px] sm:w-[240px] flex-shrink-0">
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}

function HeroCarousel({ ads }) {
  const { lang, isRTL } = useApp();
  const [idx, setIdx] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (ads.length < 2) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % ads.length), 5500);
    return () => clearInterval(id);
  }, [ads.length]);

  if (!ads.length) {
    return (
      <div className="h-[300px] sm:h-[400px] bg-black/5 border-y-2 border-black flex items-center justify-center text-black/40 text-sm">
        {lang === "ar" ? "لا توجد إعلانات" : "No ads yet"}
      </div>
    );
  }

  const ad = ads[idx];
  const Prev = isRTL ? ChevronRight : ChevronLeft;
  const Next = isRTL ? ChevronLeft : ChevronRight;

  return (
    <div
      className="relative h-[300px] sm:h-[420px] lg:h-[500px] overflow-hidden border-b-2 border-black"
      data-testid="hero-carousel"
    >
      <img src={ad.image_url} alt={ad.title_ar} className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 w-full">
          <div className="max-w-xl text-white">
            <h1
              data-testid={`hero-title-${idx}`}
              className="pb-display text-4xl sm:text-5xl lg:text-7xl font-bold mb-4 tracking-tight"
            >
              {lang === "ar" ? ad.title_ar : ad.title_en}
            </h1>
            <p className="text-base sm:text-lg mb-6 text-white/90">
              {lang === "ar" ? ad.subtitle_ar : ad.subtitle_en}
            </p>
            <button
              data-testid={`hero-cta-${idx}`}
              onClick={() => ad.link && navigate(ad.link)}
              className="bg-white text-black px-6 sm:px-8 h-12 font-bold tracking-widest text-sm hover:bg-black hover:text-white border-2 border-white transition-colors"
            >
              {t(lang, "shop_offers")}
            </button>
          </div>
        </div>
      </div>

      {ads.length > 1 && (
        <>
          <button
            data-testid="hero-prev"
            onClick={() => setIdx((idx - 1 + ads.length) % ads.length)}
            className="absolute top-1/2 -translate-y-1/2 start-3 pb-3d-dark w-10 h-10 z-10"
          >
            <Prev className="w-5 h-5" />
          </button>
          <button
            data-testid="hero-next"
            onClick={() => setIdx((idx + 1) % ads.length)}
            className="absolute top-1/2 -translate-y-1/2 end-3 pb-3d-dark w-10 h-10 z-10"
          >
            <Next className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {ads.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className={`h-1.5 transition-all border border-white ${
                  i === idx ? "w-8 bg-white" : "w-4 bg-transparent"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Marquee() {
  const { lang } = useApp();
  const msg =
    lang === "ar"
      ? "مرحبا بكم في متجر PARISBELLE · تصفح أحدث العطور بجميع أنواعها وأقسامها رجالية نسائية · نستقبل طلباتكم على مدار اليوم · اختر منتجك وأتمم عملية الشراء"
      : "Welcome to PARISBELLE · Discover the latest fragrances for men and women · We accept orders 24/7 · Pick your favorite and check out instantly";
  return (
    <div className="bg-black text-white py-3 overflow-hidden border-y-2 border-black">
      <div className="pb-marquee-track flex whitespace-nowrap gap-12 text-sm tracking-widest font-bold">
        <span>{msg}</span>
        <span>{msg}</span>
      </div>
    </div>
  );
}

function PromoTiles() {
  const { lang } = useApp();
  const navigate = useNavigate();
  const tiles = [
    {
      sub: lang === "ar" ? "مجموعة مميزة" : "Featured Collection",
      title: lang === "ar" ? "عود شرقي فاخر" : "Premium Oud",
      desc: lang === "ar" ? "اكتشف رائحة العود الأصيل" : "Discover authentic Oud",
      cta: lang === "ar" ? "تسوق الآن" : "Shop Now",
      img: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800",
      link: "/category/niche",
    },
    {
      sub: "-40% " + (lang === "ar" ? "خصم حصري" : "Exclusive Discount"),
      title: lang === "ar" ? "عطر فرنسي فاخر" : "French Luxury",
      desc: lang === "ar" ? "أناقة فرنسية في كل قطرة" : "French elegance in every drop",
      cta: lang === "ar" ? "احصل على العرض" : "Get Offer",
      img: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=800",
      link: "/category/men",
    },
    {
      sub: lang === "ar" ? "الأكثر مبيعاً" : "Best Sellers",
      title: lang === "ar" ? "عطور ربيعية منعشة" : "Spring Florals",
      desc: lang === "ar" ? "روائح زهرية رقيقة" : "Delicate floral notes",
      cta: lang === "ar" ? "استكشف المزيد" : "Explore",
      img: "https://images.unsplash.com/photo-1588405748880-12d1d2a59d75?w=800",
      link: "/category/women",
    },
  ];
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-5">
      {tiles.map((t, i) => (
        <div
          key={i}
          className="pb-card relative overflow-hidden h-[260px] sm:h-[300px] group cursor-pointer"
          onClick={() => navigate(t.link)}
          data-testid={`promo-tile-${i}`}
        >
          <img src={t.img} alt={t.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute inset-0 bg-black/40 p-6 flex flex-col justify-end text-white">
            <span className="text-xs tracking-widest font-bold mb-1">{t.sub}</span>
            <h3 className="pb-display text-2xl font-bold mb-2">{t.title}</h3>
            <p className="text-sm text-white/80 mb-3">{t.desc}</p>
            <button className="self-start bg-white text-black px-4 py-2 text-xs font-bold tracking-widest border-2 border-white hover:bg-transparent hover:text-white">
              {t.cta}
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
