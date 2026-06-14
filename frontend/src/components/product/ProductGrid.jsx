import React from "react";
import ProductCard from "@/components/product/ProductCard";

export function ProductGrid({ items }) {
  if (!items?.length) return null;
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

export function ProductScroll({ items }) {
  if (!items?.length) return null;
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
