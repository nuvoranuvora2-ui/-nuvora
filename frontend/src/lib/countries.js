export const COUNTRIES = [
  // ===== GCC Countries (شول الخليج) — Priority =====
  { code: "QA", name_en: "Qatar", name_ar: "قطر", dial: "+974", flag: "🇶🇦", region: "GCC" },
  { code: "SA", name_en: "Saudi Arabia", name_ar: "السعودية", dial: "+966", flag: "🇸🇦", region: "GCC" },
  { code: "AE", name_en: "UAE", name_ar: "الإمارات", dial: "+971", flag: "🇦🇪", region: "GCC" },
  { code: "KW", name_en: "Kuwait", name_ar: "الكويت", dial: "+965", flag: "🇰🇼", region: "GCC" },
  { code: "BH", name_en: "Bahrain", name_ar: "البحرين", dial: "+973", flag: "🇧🇭", region: "GCC" },
  { code: "OM", name_en: "Oman", name_ar: "عُمان", dial: "+968", flag: "🇴🇲", region: "GCC" },

  // ===== Levant & Wider Arab World =====
  { code: "EG", name_en: "Egypt", name_ar: "مصر", dial: "+20", flag: "🇪🇬", region: "Arab" },
  { code: "JO", name_en: "Jordan", name_ar: "الأردن", dial: "+962", flag: "🇯🇴", region: "Arab" },
  { code: "LB", name_en: "Lebanon", name_ar: "لبنان", dial: "+961", flag: "🇱🇧", region: "Arab" },
  { code: "IQ", name_en: "Iraq", name_ar: "العراق", dial: "+964", flag: "🇮🇶", region: "Arab" },
  { code: "SY", name_en: "Syria", name_ar: "سوريا", dial: "+963", flag: "🇸🇾", region: "Arab" },
  { code: "YE", name_en: "Yemen", name_ar: "اليمن", dial: "+967", flag: "🇾🇪", region: "Arab" },
  { code: "PS", name_en: "Palestine", name_ar: "فلسطين", dial: "+970", flag: "🇵🇸", region: "Arab" },
  { code: "MA", name_en: "Morocco", name_ar: "المغرب", dial: "+212", flag: "🇲🇦", region: "Arab" },
  { code: "TN", name_en: "Tunisia", name_ar: "تونس", dial: "+216", flag: "🇹🇳", region: "Arab" },
  { code: "DZ", name_en: "Algeria", name_ar: "الجزائر", dial: "+213", flag: "🇩🇿", region: "Arab" },
  { code: "LY", name_en: "Libya", name_ar: "ليبيا", dial: "+218", flag: "🇱🇾", region: "Arab" },
  { code: "SD", name_en: "Sudan", name_ar: "السودان", dial: "+249", flag: "🇸🇩", region: "Arab" },
  { code: "MR", name_en: "Mauritania", name_ar: "موريتانيا", dial: "+222", flag: "🇲🇷", region: "Arab" },
  { code: "DJ", name_en: "Djibouti", name_ar: "جيبوتي", dial: "+253", flag: "🇩🇯", region: "Arab" },
  { code: "SO", name_en: "Somalia", name_ar: "الصومال", dial: "+252", flag: "🇸🇴", region: "Arab" },
  { code: "KM", name_en: "Comoros", name_ar: "جزر القمر", dial: "+269", flag: "🇰🇲", region: "Arab" },

  // ===== Turkey / Iran =====
  { code: "TR", name_en: "Turkey", name_ar: "تركيا", dial: "+90", flag: "🇹🇷", region: "ME" },
  { code: "IR", name_en: "Iran", name_ar: "إيران", dial: "+98", flag: "🇮🇷", region: "ME" },

  // ===== North America =====
  { code: "US", name_en: "United States", name_ar: "أمريكا", dial: "+1", flag: "🇺🇸", region: "World" },
  { code: "CA", name_en: "Canada", name_ar: "كندا", dial: "+1", flag: "🇨🇦", region: "World" },

  // ===== Europe =====
  { code: "GB", name_en: "United Kingdom", name_ar: "بريطانيا", dial: "+44", flag: "🇬🇧", region: "World" },
  { code: "FR", name_en: "France", name_ar: "فرنسا", dial: "+33", flag: "🇫🇷", region: "World" },
  { code: "DE", name_en: "Germany", name_ar: "ألمانيا", dial: "+49", flag: "🇩🇪", region: "World" },
  { code: "IT", name_en: "Italy", name_ar: "إيطاليا", dial: "+39", flag: "🇮🇹", region: "World" },
  { code: "ES", name_en: "Spain", name_ar: "إسبانيا", dial: "+34", flag: "🇪🇸", region: "World" },
  { code: "NL", name_en: "Netherlands", name_ar: "هولندا", dial: "+31", flag: "🇳🇱", region: "World" },
  { code: "BE", name_en: "Belgium", name_ar: "بلجيكا", dial: "+32", flag: "🇧🇪", region: "World" },
  { code: "CH", name_en: "Switzerland", name_ar: "سويسرا", dial: "+41", flag: "🇨🇭", region: "World" },
  { code: "SE", name_en: "Sweden", name_ar: "السويد", dial: "+46", flag: "🇸🇪", region: "World" },
  { code: "NO", name_en: "Norway", name_ar: "النرويج", dial: "+47", flag: "🇳🇴", region: "World" },

  // ===== Asia =====
  { code: "IN", name_en: "India", name_ar: "الهند", dial: "+91", flag: "🇮🇳", region: "World" },
  { code: "PK", name_en: "Pakistan", name_ar: "باكستان", dial: "+92", flag: "🇵🇰", region: "World" },
  { code: "BD", name_en: "Bangladesh", name_ar: "بنغلاديش", dial: "+880", flag: "🇧🇩", region: "World" },
  { code: "ID", name_en: "Indonesia", name_ar: "إندونيسيا", dial: "+62", flag: "🇮🇩", region: "World" },
  { code: "MY", name_en: "Malaysia", name_ar: "ماليزيا", dial: "+60", flag: "🇲🇾", region: "World" },
  { code: "SG", name_en: "Singapore", name_ar: "سنغافورة", dial: "+65", flag: "🇸🇬", region: "World" },
  { code: "PH", name_en: "Philippines", name_ar: "الفلبين", dial: "+63", flag: "🇵🇭", region: "World" },
  { code: "TH", name_en: "Thailand", name_ar: "تايلاند", dial: "+66", flag: "🇹🇭", region: "World" },
  { code: "CN", name_en: "China", name_ar: "الصين", dial: "+86", flag: "🇨🇳", region: "World" },
  { code: "JP", name_en: "Japan", name_ar: "اليابان", dial: "+81", flag: "🇯🇵", region: "World" },
  { code: "KR", name_en: "South Korea", name_ar: "كوريا", dial: "+82", flag: "🇰🇷", region: "World" },

  // ===== Oceania & Africa =====
  { code: "AU", name_en: "Australia", name_ar: "أستراليا", dial: "+61", flag: "🇦🇺", region: "World" },
  { code: "NZ", name_en: "New Zealand", name_ar: "نيوزيلندا", dial: "+64", flag: "🇳🇿", region: "World" },
  { code: "ZA", name_en: "South Africa", name_ar: "جنوب أفريقيا", dial: "+27", flag: "🇿🇦", region: "World" },
  { code: "NG", name_en: "Nigeria", name_ar: "نيجيريا", dial: "+234", flag: "🇳🇬", region: "World" },
  { code: "KE", name_en: "Kenya", name_ar: "كينيا", dial: "+254", flag: "🇰🇪", region: "World" },
];

export const REGION_LABELS = {
  ar: { GCC: "دول الخليج", Arab: "الدول العربية", ME: "الشرق الأوسط", World: "العالم" },
  en: { GCC: "Gulf (GCC)", Arab: "Arab World", ME: "Middle East", World: "Worldwide" },
};

export function getCountryByDial(dial) {
  return COUNTRIES.find((c) => c.dial === dial) || COUNTRIES[0];
}

export function getCountryByCode(code) {
  return COUNTRIES.find((c) => c.code === code) || COUNTRIES[0];
}

export function filterCountries(query, lang = "ar") {
  if (!query) return COUNTRIES;
  const q = query.toLowerCase().trim();
  return COUNTRIES.filter(
    (c) =>
      c.dial.includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.name_en.toLowerCase().includes(q) ||
      c.name_ar.includes(q)
  );
}

export function groupByRegion(countries) {
  const out = { GCC: [], Arab: [], ME: [], World: [] };
  countries.forEach((c) => {
    (out[c.region] || out.World).push(c);
  });
  return out;
}
