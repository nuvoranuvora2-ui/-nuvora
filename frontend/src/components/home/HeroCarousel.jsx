import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

export default function HeroCarousel({ ads }) {
  const { lang, isRTL } = useApp();
  const [idx, setIdx] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!ads || ads.length < 2) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % ads.length), 5500);
    return () => clearInterval(id);
  }, [ads]);

  if (!ads || !ads.length) {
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
                aria-label={`slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
