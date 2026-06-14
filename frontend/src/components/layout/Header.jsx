import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, ShoppingBag, User, ArrowRight, ArrowLeft, Globe, Search } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import { assetUrl } from "@/lib/api";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    lang,
    setLang,
    isRTL,
    user,
    cartCount,
    setCartOpen,
    setAuthOpen,
    setMenuOpen,
    brand,
  } = useApp();

  const BackArrow = isRTL ? ArrowRight : ArrowLeft;
  const canGoBack = location.pathname !== "/";

  return (
    <header className="sticky top-0 z-50 bg-black text-white border-b-2 border-black">
      {/* Top black bar */}
      <div className="h-16 sm:h-20 flex items-center justify-between px-3 sm:px-6 gap-2">
        {/* RIGHT in RTL = Menu + Language (start side in flex) */}
        <div className="flex items-center gap-2 sm:gap-3 flex-1">
          <button
            data-testid="header-menu-btn"
            onClick={() => setMenuOpen(true)}
            className="pb-3d-dark w-10 h-10 sm:w-11 sm:h-11"
            aria-label={t(lang, "menu")}
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            data-testid="header-lang-toggle"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className="pb-3d-dark px-3 h-10 sm:h-11 text-xs sm:text-sm font-bold tracking-widest gap-1"
          >
            <Globe className="w-4 h-4" />
            {lang === "ar" ? "EN" : "AR"}
          </button>
        </div>

        {/* CENTER = Brand logo box */}
        <div
          onClick={() => navigate("/")}
          data-testid="header-brand-logo"
          className="cursor-pointer flex items-center justify-center"
        >
          {brand?.logo_url ? (
            <div className="bg-white p-1 border-2 border-white h-12 sm:h-14 flex items-center px-2">
              <img
                src={assetUrl(brand.logo_url)}
                alt={brand.brand_name || "PARISBELLE"}
                className="h-full w-auto object-contain"
              />
            </div>
          ) : (
            <div className="pb-logo-box text-sm sm:text-base whitespace-nowrap">
              {brand?.brand_name || "PARISBELLE"}
            </div>
          )}
        </div>

        {/* LEFT in RTL = Back + Account + Cart (end side in flex) */}
        <div className="flex items-center gap-2 sm:gap-3 flex-1 justify-end">
          {canGoBack && (
            <button
              data-testid="header-back-btn"
              onClick={() => navigate(-1)}
              className="pb-3d-dark px-2 sm:px-3 h-10 sm:h-11 text-xs gap-1 hidden sm:flex"
            >
              <BackArrow className="w-4 h-4" />
              <span className="hidden md:inline tracking-widest">{t(lang, "back")}</span>
            </button>
          )}
          <button
            data-testid="header-account-btn"
            onClick={() => (user ? navigate("/my-orders") : setAuthOpen(true))}
            className="pb-3d-dark w-10 h-10 sm:w-11 sm:h-11 relative"
            aria-label={t(lang, "account")}
          >
            <User className="w-5 h-5" />
            {user && (
              <span className="absolute -bottom-1 -right-1 bg-white text-black text-[8px] w-3 h-3 rounded-full border border-black" />
            )}
          </button>
          <button
            data-testid="header-cart-btn"
            onClick={() => setCartOpen(true)}
            className="pb-3d-dark w-10 h-10 sm:w-11 sm:h-11 relative"
            aria-label={t(lang, "cart")}
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span
                data-testid="header-cart-count"
                className="absolute -top-2 -right-2 bg-white text-black text-[10px] font-bold w-5 h-5 flex items-center justify-center border-2 border-black"
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Search bar below black header */}
      <div className="bg-white border-t-2 border-black py-4 px-3 sm:px-6">
        <SearchBar />
      </div>
    </header>
  );
}

function SearchBar() {
  const { lang } = useApp();
  const navigate = useNavigate();
  const [q, setQ] = React.useState("");
  const onSubmit = (e) => {
    e.preventDefault();
    if (q.trim()) navigate(`/category/all?q=${encodeURIComponent(q.trim())}`);
  };
  return (
    <form
      onSubmit={onSubmit}
      data-testid="header-search-form"
      className="max-w-4xl mx-auto bg-white border-2 border-black h-12 sm:h-14 flex items-center px-3 sm:px-4 gap-3"
    >
      <Search className="w-5 h-5 text-black flex-shrink-0" />
      <input
        data-testid="header-search-input"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t(lang, "search_placeholder")}
        className="flex-1 bg-transparent outline-none text-black placeholder-black/40 text-sm sm:text-base"
      />
      <button
        type="submit"
        data-testid="header-search-submit"
        className="bg-black text-white px-4 sm:px-6 h-9 sm:h-10 text-xs sm:text-sm font-bold tracking-widest"
      >
        {lang === "ar" ? "بحث" : "SEARCH"}
      </button>
    </form>
  );
}
