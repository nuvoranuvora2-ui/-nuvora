import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

export default function Section({ title, viewAllLink, children }) {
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
