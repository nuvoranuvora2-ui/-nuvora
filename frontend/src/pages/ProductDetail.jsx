import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import { Star, Plus, Minus } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams();
  const { lang, addToCart } = useApp();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    api.get(`/products/${id}`).then(({ data }) => setProduct(data));
  }, [id]);

  if (!product) return <div className="p-10 text-center">...</div>;
  const name = lang === "ar" ? product.name_ar : product.name_en;
  const desc = lang === "ar" ? product.description_ar : product.description_en;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid md:grid-cols-2 gap-10" data-testid="product-detail">
      <div className="border-2 border-black bg-white overflow-hidden">
        <img src={product.image_url} alt={name} className="w-full aspect-square object-cover" />
      </div>
      <div className="flex flex-col">
        {product.discount_pct > 0 && (
          <span className="self-start bg-black text-white px-3 py-1 text-xs font-bold mb-3">
            -{product.discount_pct}%
          </span>
        )}
        <h1 className="pb-display text-3xl sm:text-5xl font-bold mb-3">{name}</h1>
        <div className="flex items-center gap-2 mb-4 text-sm text-black/70">
          <Star className="w-4 h-4 fill-black text-black" />
          <span className="font-bold text-black">{product.rating?.toFixed(1)}</span>
          <span>({product.reviews_count} {t(lang, "reviews")})</span>
        </div>
        <div className="flex items-baseline gap-3 mb-6 border-y-2 border-black py-4">
          <span className="text-4xl font-bold pb-display">{Math.round(product.price)} {t(lang, "currency")}</span>
          {product.original_price > product.price && (
            <span className="text-lg text-black/40 line-through">{Math.round(product.original_price)}</span>
          )}
        </div>
        <p className="text-black/70 leading-relaxed mb-8">{desc}</p>
        <div className="flex items-center gap-4 mb-6">
          <span className="font-bold tracking-widest text-sm">{t(lang, "quantity")}</span>
          <div className="flex items-center border-2 border-black">
            <button data-testid="pd-dec" onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-10 h-10 hover:bg-black hover:text-white">
              <Minus className="w-4 h-4 mx-auto" />
            </button>
            <span className="w-10 text-center font-bold">{qty}</span>
            <button data-testid="pd-inc" onClick={() => setQty((q) => q + 1)} className="w-10 h-10 hover:bg-black hover:text-white">
              <Plus className="w-4 h-4 mx-auto" />
            </button>
          </div>
        </div>
        <button
          data-testid="pd-add-to-cart"
          onClick={() => addToCart(product, qty)}
          className="bg-black text-white h-14 font-bold tracking-widest text-sm hover:bg-white hover:text-black border-2 border-black transition-colors"
        >
          {t(lang, "add_to_cart")}
        </button>
      </div>
    </div>
  );
}
