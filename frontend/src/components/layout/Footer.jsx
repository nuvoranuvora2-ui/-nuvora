import React, { useEffect, useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import api from "@/lib/api";
import { Instagram, Twitter, Facebook, Send } from "lucide-react";

export default function Footer() {
  const { lang, brand } = useApp();
  const [gateways, setGateways] = useState([]);

  useEffect(() => {
    api.get("/payment-gateways").then(({ data }) => setGateways(data)).catch(() => {});
  }, []);

  return (
    <footer className="bg-black text-white mt-16 border-t-2 border-black">
      {/* Newsletter */}
      <div className="py-12 px-4 sm:px-8 border-b border-white/20 max-w-5xl mx-auto text-center">
        <h3 className="pb-display text-3xl sm:text-4xl font-bold mb-3" data-testid="footer-newsletter-title">
          {t(lang, "newsletter_title")}
        </h3>
        <p className="text-white/70 mb-6 text-sm sm:text-base">{t(lang, "newsletter_sub")}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
          }}
          className="flex max-w-md mx-auto border-2 border-white"
        >
          <input
            data-testid="footer-newsletter-email"
            type="email"
            placeholder={t(lang, "your_email")}
            className="flex-1 bg-transparent text-white placeholder-white/40 px-4 py-3 outline-none text-sm"
          />
          <button
            data-testid="footer-newsletter-submit"
            type="submit"
            className="bg-white text-black px-5 font-bold tracking-widest text-xs flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            {t(lang, "subscribe")}
          </button>
        </form>
      </div>

      {/* Main columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-10 text-sm">
        <div>
          <div className="pb-logo-box inline-block mb-4">{brand?.brand_name || "PARISBELLE"}</div>
          <p className="text-white/60 leading-relaxed">
            {lang === "ar"
              ? "أفخم العطور العالمية والنيش بين يديك."
              : "World-class luxury fragrances at your fingertips."}
          </p>
        </div>
        <div>
          <h4 className="pb-display text-lg font-bold mb-4 tracking-wider">{t(lang, "quick_links")}</h4>
          <ul className="space-y-2 text-white/70">
            <li>{t(lang, "home")}</li>
            <li>{t(lang, "categories")}</li>
            <li>{t(lang, "offers")}</li>
            <li>{t(lang, "about")}</li>
            <li>{t(lang, "contact")}</li>
          </ul>
        </div>
        <div>
          <h4 className="pb-display text-lg font-bold mb-4 tracking-wider">{t(lang, "follow_us")}</h4>
          <div className="flex gap-3">
            <a className="pb-3d-dark w-10 h-10" href="#" aria-label="Instagram"><Instagram className="w-5 h-5" /></a>
            <a className="pb-3d-dark w-10 h-10" href="#" aria-label="Twitter"><Twitter className="w-5 h-5" /></a>
            <a className="pb-3d-dark w-10 h-10" href="#" aria-label="Facebook"><Facebook className="w-5 h-5" /></a>
          </div>
        </div>

        {/* Payment Gateways */}
        <div data-testid="footer-payment-gateways">
          <h4 className="pb-display text-lg font-bold mb-4 tracking-wider">{t(lang, "payment_methods")}</h4>
          <div className="border-2 border-white p-3 grid grid-cols-3 gap-2 bg-white">
            {gateways.length === 0 ? (
              <span className="text-black/50 text-xs col-span-3 text-center">—</span>
            ) : (
              gateways.map((g) => (
                <div
                  key={g.id}
                  data-testid={`pg-${g.name}`}
                  className="bg-white border border-black p-2 flex items-center justify-center h-12"
                  title={g.name}
                >
                  <img
                    src={g.icon_url}
                    alt={g.name}
                    className="h-7 w-auto object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      e.currentTarget.parentElement.textContent = g.name;
                    }}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-white/20 py-4 text-center text-white/50 text-xs px-4">
        © {new Date().getFullYear()} {brand?.brand_name || "PARISBELLE"} · {t(lang, "rights")}
      </div>
    </footer>
  );
}
