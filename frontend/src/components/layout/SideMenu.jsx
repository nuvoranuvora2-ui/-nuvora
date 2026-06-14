import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import api from "@/lib/api";
import { X } from "lucide-react";

export default function SideMenu() {
  const { menuOpen, setMenuOpen, lang, isRTL } = useApp();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get("/categories").then(({ data }) => setCategories(data)).catch(() => {});
  }, []);

  const go = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
      <SheetContent
        side={isRTL ? "right" : "left"}
        className="bg-white border-2 border-black p-0 w-[300px] sm:w-[360px] [&>button]:hidden"
      >
        <SheetHeader className="bg-black text-white p-4 border-b-2 border-black">
          <SheetTitle className="text-white flex items-center justify-between">
            <span className="pb-display tracking-widest">{t(lang, "categories")}</span>
            <button
              data-testid="sidemenu-close-btn"
              onClick={() => setMenuOpen(false)}
              className="pb-3d-dark w-8 h-8"
            >
              <X className="w-4 h-4" />
            </button>
          </SheetTitle>
        </SheetHeader>
        <div className="flex flex-col">
          <button
            data-testid="sidemenu-home"
            onClick={() => go("/")}
            className="text-start px-5 py-4 border-b border-black hover:bg-black hover:text-white transition-colors font-bold tracking-wide"
          >
            {t(lang, "home")}
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              data-testid={`sidemenu-cat-${c.slug}`}
              onClick={() => go(`/category/${c.slug}`)}
              className="text-start px-5 py-4 border-b border-black hover:bg-black hover:text-white transition-colors"
            >
              {lang === "ar" ? c.name_ar : c.name_en}
            </button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
