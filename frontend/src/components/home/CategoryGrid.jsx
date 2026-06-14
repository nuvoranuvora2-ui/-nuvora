import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";

export default function CategoryGrid({ categories }) {
  const { lang } = useApp();
  const navigate = useNavigate();
  if (!categories?.length) return null;
  return (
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
  );
}
