import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "@/lib/api";
import { applyTheme, themeConfig } from "@/config/theme";

const AppContext = createContext(null);

const CART_KEY = "pb_cart_v1";
const LANG_KEY = "pb_lang";

export function AppProvider({ children }) {
  const [lang, setLangState] = useState(
    () => localStorage.getItem(LANG_KEY) || themeConfig.locale.defaultLanguage
  );
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    } catch {
      return [];
    }
  });
  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [brand, setBrand] = useState({ brand_name: "PARISBELLE", logo_url: null });

  const isRTL = lang === "ar";

  const setLang = useCallback((newLang) => {
    localStorage.setItem(LANG_KEY, newLang);
    setLangState(newLang);
  }, []);

  // Update html lang/dir & apply theme variables once
  useEffect(() => {
    applyTheme(themeConfig);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  // Persist cart
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  // Check auth on mount (skip if returning from oauth callback)
  const checkAuth = useCallback(async () => {
    if (window.location.hash?.includes("session_id=")) {
      setLoadingUser(false);
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      setUser(data);
    } catch {
      setUser(null);
    } finally {
      setLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Load brand settings
  useEffect(() => {
    api
      .get("/brand")
      .then(({ data }) => setBrand(data))
      .catch(() => {});
  }, []);

  const refreshBrand = useCallback(async () => {
    const { data } = await api.get("/brand");
    setBrand(data);
  }, []);

  const addToCart = useCallback((product, qty = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.product_id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [
        ...prev,
        {
          product_id: product.id,
          name_ar: product.name_ar,
          name_en: product.name_en,
          price: product.price,
          image_url: product.image_url,
          quantity: qty,
        },
      ];
    });
  }, []);

  const updateQty = useCallback((product_id, qty) => {
    setCart((prev) =>
      prev
        .map((c) => (c.product_id === product_id ? { ...c, quantity: qty } : c))
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((product_id) => {
    setCart((prev) => prev.filter((c) => c.product_id !== product_id));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);
  const cartTotal = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  const login = useCallback(
    (token, userData) => {
      localStorage.setItem("pb_token", token);
      setUser(userData);
      setAuthOpen(false);
    },
    [setUser]
  );

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {}
    localStorage.removeItem("pb_token");
    setUser(null);
  }, []);

  const value = {
    lang,
    setLang,
    isRTL,
    user,
    setUser,
    loadingUser,
    cart,
    cartCount,
    cartTotal,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
    authOpen,
    setAuthOpen,
    cartOpen,
    setCartOpen,
    menuOpen,
    setMenuOpen,
    login,
    logout,
    brand,
    refreshBrand,
    checkAuth,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
