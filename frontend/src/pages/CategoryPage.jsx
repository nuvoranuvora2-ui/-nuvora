import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import api from "@/lib/api";
import ProductCard from "@/components/product/ProductCard";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

export default function CategoryPage() {
  const { slug } = useParams();
  const [search] = useSearchParams();
  const q = search.get("q") || "";
  const { lang } = useApp();
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (slug !== "all") params.set("category", slug);
    if (q) params.set("search", q);
    api.get(`/products?${params.toString()}`).then(({ data }) => setItems(data));
    api.get("/categories").then(({ data }) => {
      const c = data.find((c) => c.slug === slug);
      if (c) setTitle(lang === "ar" ? c.name_ar : c.name_en);
      else if (q) setTitle(`"${q}"`);
      else setTitle(lang === "ar" ? "كل المنتجات" : "All Products");
    });
  }, [slug, q, lang]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="pb-display text-3xl sm:text-5xl font-bold mb-2" data-testid="category-title">{title}</h1>
      <p className="text-black/60 text-sm mb-8 border-b-2 border-black pb-4">
        {items.length} {lang === "ar" ? "منتج" : "products"}
      </p>
      {items.length === 0 ? (
        <div className="py-20 text-center text-black/50">{lang === "ar" ? "لا توجد منتجات" : "No products"}</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
