import React from "react";
import { useNavigate } from "react-router-dom";
import { Star } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

export default function ProductCard({ product }) {
  const { lang, addToCart } = useApp();
  const navigate = useNavigate();
  const name = lang === "ar" ? product.name_ar : product.name_en;
  return (
    <div className="pb-card flex flex-col" data-testid={`product-card-${product.id}`}>
      <div
        className="relative cursor-pointer aspect-[3/4] overflow-hidden bg-white border-b-2 border-black"
        onClick={() => navigate(`/product/${product.id}`)}
      >
        {product.discount_pct > 0 && (
          <span className="pb-badge">-{product.discount_pct}%</span>
        )}
        <img
          src={product.image_url}
          alt={name}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
        />
      </div>
      <div className="p-3 sm:p-4 flex flex-col gap-2 flex-1">
        <h3
          onClick={() => navigate(`/product/${product.id}`)}
          className="font-bold text-sm sm:text-base cursor-pointer hover:underline line-clamp-2 min-h-[2.5rem]"
        >
          {name}
        </h3>
        <div className="flex items-center gap-1 text-xs text-black/60">
          <Star className="w-3 h-3 fill-black text-black" />
          <span className="font-bold text-black">{product.rating?.toFixed(1) ?? "4.5"}</span>
          <span>({product.reviews_count ?? 0})</span>
        </div>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-lg font-bold pb-display">
            {Math.round(product.price)} {t(lang, "currency")}
          </span>
          {product.original_price > product.price && (
            <span className="text-xs text-black/40 line-through">
              {Math.round(product.original_price)}
            </span>
          )}
        </div>
        <button
          data-testid={`product-add-${product.id}`}
          onClick={() => addToCart(product)}
          className="mt-2 bg-black text-white py-2.5 font-bold tracking-widest text-xs hover:bg-white hover:text-black border-2 border-black transition-colors"
        >
          {t(lang, "add_to_cart")}
        </button>
      </div>
    </div>
  );
}
