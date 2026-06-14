/**
 * PARISBELLE Theme Configuration — LUXURY BLACK & GOLD EDITION
 *
 * Single source of truth for ALL visual branding.
 * Aesthetic: Sophisticated Deep Black + Rich Gold accents on warm cream/ivory.
 * Soft 12px radius for premium boutique feel.
 *
 * Note: CSS variables are auto-injected at runtime by ThemeProvider (see contexts/AppContext.jsx).
 * Override any value via REACT_APP_* env vars without touching code.
 */

const fromEnv = (key, fallback) => process.env[key] || fallback;

export const themeConfig = {
  brand: {
    name: fromEnv("REACT_APP_BRAND_NAME", "PARISBELLE"),
    tagline_ar: "أفخم العطور العالمية والنيش",
    tagline_en: "Luxury Fashion Boutique",
  },

  // -------- COLORS — Deep Black + Rich Gold on Warm Cream --------
  colors: {
    primary: fromEnv("REACT_APP_COLOR_PRIMARY", "#0A0A0A"),           // Deep black
    primaryForeground: fromEnv("REACT_APP_COLOR_PRIMARY_FG", "#FAF7F2"), // Warm cream on black
    secondary: fromEnv("REACT_APP_COLOR_SECONDARY", "#FFFFFF"),        // Pure white surfaces
    secondaryForeground: fromEnv("REACT_APP_COLOR_SECONDARY_FG", "#0A0A0A"),
    accent: fromEnv("REACT_APP_COLOR_ACCENT", "#C9A961"),              // Rich gold
    accentForeground: fromEnv("REACT_APP_COLOR_ACCENT_FG", "#0A0A0A"),
    background: fromEnv("REACT_APP_COLOR_BG", "#FAF7F2"),              // Warm ivory (not pure white)
    surface: fromEnv("REACT_APP_COLOR_SURFACE", "#FFFFFF"),            // Cards
    border: fromEnv("REACT_APP_COLOR_BORDER", "#0A0A0A"),
    borderSoft: fromEnv("REACT_APP_COLOR_BORDER_SOFT", "#C9A961"),     // Gold soft border
    text: fromEnv("REACT_APP_COLOR_TEXT", "#0A0A0A"),
    textMuted: fromEnv("REACT_APP_COLOR_TEXT_MUTED", "#6B6258"),
    success: "#1F7A4D",
    danger: "#B91C1C",
  },

  // -------- BORDERS / RADIUS — Soft 12px luxury --------
  borders: {
    radius: fromEnv("REACT_APP_RADIUS", "12px"),
    radiusSmall: fromEnv("REACT_APP_RADIUS_SM", "8px"),
    width: fromEnv("REACT_APP_BORDER_WIDTH", "1.5px"),
    style: "solid",
  },

  // -------- TYPOGRAPHY --------
  fonts: {
    arabicBody: fromEnv("REACT_APP_FONT_AR_BODY", "'Tajawal', 'Amiri', sans-serif"),
    arabicHeading: fromEnv("REACT_APP_FONT_AR_HEAD", "'Amiri', 'Tajawal', serif"),
    englishBody: fromEnv("REACT_APP_FONT_EN_BODY", "'Outfit', system-ui, sans-serif"),
    englishHeading: fromEnv("REACT_APP_FONT_EN_HEAD", "'Playfair Display', serif"),
  },

  // -------- SHADOWS — Minimal high-contrast 3D --------
  shadows: {
    button3d: fromEnv("REACT_APP_SHADOW_3D", "4px 4px 0 0 #0A0A0A"),
    button3dDark: fromEnv("REACT_APP_SHADOW_3D_DARK", "4px 4px 0 0 #C9A961"),
    cardHover: "6px 6px 0 0 #0A0A0A",
    soft: "0 4px 14px 0 rgba(10,10,10,0.10)",
    gold: "0 0 0 2px #C9A961",
  },

  // -------- LAYOUT --------
  layout: {
    headerHeight: "5rem",
    maxWidth: "80rem",
    sectionPaddingY: "4rem",
  },

  // -------- LOCALE --------
  locale: {
    defaultLanguage: fromEnv("REACT_APP_DEFAULT_LANG", "ar"),
    defaultDirection: "rtl",
    currencyAR: "ر.ق",
    currencyEN: "QAR",
    defaultCountryDial: fromEnv("REACT_APP_DEFAULT_COUNTRY_DIAL", "+974"),
  },
};

/**
 * Apply the theme to the document by writing CSS custom properties.
 * Called once by AppProvider on mount; values can then be read via var(--pb-*).
 */
export function applyTheme(theme = themeConfig) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const setVar = (k, v) => root.style.setProperty(k, v);

  Object.entries(theme.colors).forEach(([k, v]) => {
    setVar(`--pb-color-${kebab(k)}`, v);
  });
  setVar("--pb-radius", theme.borders.radius);
  setVar("--pb-radius-sm", theme.borders.radiusSmall);
  setVar("--pb-border-width", theme.borders.width);
  setVar("--pb-font-ar-body", theme.fonts.arabicBody);
  setVar("--pb-font-ar-head", theme.fonts.arabicHeading);
  setVar("--pb-font-en-body", theme.fonts.englishBody);
  setVar("--pb-font-en-head", theme.fonts.englishHeading);
  setVar("--pb-shadow-3d", theme.shadows.button3d);
  setVar("--pb-shadow-3d-dark", theme.shadows.button3dDark);
  setVar("--pb-shadow-card", theme.shadows.cardHover);
  setVar("--pb-shadow-soft", theme.shadows.soft);
  setVar("--pb-shadow-gold", theme.shadows.gold);
  setVar("--pb-header-h", theme.layout.headerHeight);
  setVar("--pb-max-w", theme.layout.maxWidth);
}

function kebab(s) {
  return s.replace(/([A-Z])/g, "-$1").toLowerCase();
}

export default themeConfig;
