/**
 * PARISBELLE Theme Configuration
 *
 * Single source of truth for ALL visual branding.
 * Change values here to re-skin the entire store without touching components.
 *
 * Note: CSS variables are auto-injected at runtime by ThemeProvider (see contexts/AppContext.jsx).
 * You can also override at build time via the same-named REACT_APP_* env vars.
 */

const fromEnv = (key, fallback) => process.env[key] || fallback;

export const themeConfig = {
  brand: {
    name: fromEnv("REACT_APP_BRAND_NAME", "PARISBELLE"),
    tagline_ar: "أفخم العطور العالمية والنيش",
    tagline_en: "Luxury Fashion Boutique",
  },

  // -------- COLORS --------
  // Pure monochrome by default. Edit here to fully rebrand.
  colors: {
    primary: fromEnv("REACT_APP_COLOR_PRIMARY", "#000000"),
    primaryForeground: fromEnv("REACT_APP_COLOR_PRIMARY_FG", "#FFFFFF"),
    secondary: fromEnv("REACT_APP_COLOR_SECONDARY", "#FFFFFF"),
    secondaryForeground: fromEnv("REACT_APP_COLOR_SECONDARY_FG", "#000000"),
    accent: fromEnv("REACT_APP_COLOR_ACCENT", "#000000"),
    background: fromEnv("REACT_APP_COLOR_BG", "#FFFFFF"),
    surface: fromEnv("REACT_APP_COLOR_SURFACE", "#FFFFFF"),
    border: fromEnv("REACT_APP_COLOR_BORDER", "#000000"),
    text: fromEnv("REACT_APP_COLOR_TEXT", "#000000"),
    textMuted: fromEnv("REACT_APP_COLOR_TEXT_MUTED", "#555555"),
    success: "#000000",
    danger: "#dc2626",
  },

  // -------- BORDERS / RADIUS --------
  // Set radius to a non-zero value like "12px" for a soft-rounded brand.
  borders: {
    radius: fromEnv("REACT_APP_RADIUS", "0px"),
    width: fromEnv("REACT_APP_BORDER_WIDTH", "2px"),
    style: "solid",
  },

  // -------- TYPOGRAPHY --------
  // Swap to any Google Fonts loaded in index.css.
  fonts: {
    arabicBody: fromEnv("REACT_APP_FONT_AR_BODY", "'Tajawal', 'Amiri', sans-serif"),
    arabicHeading: fromEnv("REACT_APP_FONT_AR_HEAD", "'Amiri', 'Tajawal', serif"),
    englishBody: fromEnv("REACT_APP_FONT_EN_BODY", "'Outfit', system-ui, sans-serif"),
    englishHeading: fromEnv("REACT_APP_FONT_EN_HEAD", "'Playfair Display', serif"),
  },

  // -------- SHADOWS --------
  shadows: {
    button3d: fromEnv("REACT_APP_SHADOW_3D", "3px 3px 0 0 #000000"),
    button3dDark: fromEnv("REACT_APP_SHADOW_3D_DARK", "3px 3px 0 0 #FFFFFF"),
    cardHover: "4px 4px 0 0 #000000",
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

  // Colors
  Object.entries(theme.colors).forEach(([k, v]) => {
    setVar(`--pb-color-${kebab(k)}`, v);
  });
  // Borders
  setVar("--pb-radius", theme.borders.radius);
  setVar("--pb-border-width", theme.borders.width);
  // Fonts
  setVar("--pb-font-ar-body", theme.fonts.arabicBody);
  setVar("--pb-font-ar-head", theme.fonts.arabicHeading);
  setVar("--pb-font-en-body", theme.fonts.englishBody);
  setVar("--pb-font-en-head", theme.fonts.englishHeading);
  // Shadows
  setVar("--pb-shadow-3d", theme.shadows.button3d);
  setVar("--pb-shadow-3d-dark", theme.shadows.button3dDark);
  setVar("--pb-shadow-card", theme.shadows.cardHover);
  // Layout
  setVar("--pb-header-h", theme.layout.headerHeight);
  setVar("--pb-max-w", theme.layout.maxWidth);
}

function kebab(s) {
  return s.replace(/([A-Z])/g, "-$1").toLowerCase();
}

export default themeConfig;
