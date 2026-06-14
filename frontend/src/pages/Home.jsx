import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import HeroCarousel from "@/components/home/HeroCarousel";
import CategoryGrid from "@/components/home/CategoryGrid";
import Marquee from "@/components/home/Marquee";
import PromoTiles from "@/components/home/PromoTiles";
import Section from "@/components/home/Section";
import { ProductGrid, ProductScroll } from "@/components/product/ProductGrid";

export default function Home() {
  const { lang } = useApp();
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

  const marqueeAr =
    "مرحبا بكم في متجر PARISBELLE · تصفح أحدث العطور بجميع أنواعها وأقسامها رجالية نسائية · نستقبل طلباتكم على مدار اليوم · اختر منتجك وأتمم عملية الشراء";
  const marqueeEn =
    "Welcome to PARISBELLE · Discover the latest fragrances for men and women · We accept orders 24/7 · Pick your favorite and check out instantly";

  const promoTiles = [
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
    <div className="bg-white">
      <HeroCarousel ads={ads} />

      <Section title={t(lang, "store_categories")}>
        <CategoryGrid categories={categories} />
      </Section>

      {featured.length > 0 && (
        <Section title={t(lang, "summer_picks")} viewAllLink="/category/new">
          <ProductScroll items={featured} />
        </Section>
      )}

      <Marquee messageAr={marqueeAr} messageEn={marqueeEn} />

      {offers.length > 0 && (
        <Section title={t(lang, "current_offers")} viewAllLink="/category/all">
          <ProductGrid items={offers} />
        </Section>
      )}

      {bundles.length > 0 && (
        <Section title={t(lang, "bundle_section")} viewAllLink="/category/sets">
          <ProductGrid items={bundles} />
        </Section>
      )}

      <PromoTiles tiles={promoTiles} />

      {varied.length > 0 && (
        <Section title={t(lang, "varied_products")}>
          <ProductGrid items={varied} />
        </Section>
      )}
    </div>
  );
}
