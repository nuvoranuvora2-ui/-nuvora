import React, { useState, useMemo } from "react";
import { Search } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useApp } from "@/contexts/AppContext";
import {
  COUNTRIES,
  REGION_LABELS,
  filterCountries,
  groupByRegion,
  getCountryByDial,
} from "@/lib/countries";

/**
 * Reusable country dial-code picker with search and region grouping.
 * Used in AuthModal (phone tab) and Checkout.
 */
export default function CountryPicker({ value, onChange, testid = "country-picker" }) {
  const { lang } = useApp();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const country = getCountryByDial(value);

  const grouped = useMemo(() => {
    const list = filterCountries(query, lang);
    return groupByRegion(list);
  }, [query, lang]);

  const select = (c) => {
    onChange(c.dial);
    setOpen(false);
    setQuery("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-testid={`${testid}-trigger`}
          className="w-32 h-12 flex items-center justify-center gap-2 border-e-[1.5px] bg-white outline-none hover:bg-[var(--pb-color-background)] transition-colors"
          style={{ borderColor: "var(--pb-color-border)" }}
        >
          <span className="text-xl">{country.flag}</span>
          <span className="text-sm font-bold pb-text-fg">{country.dial}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-72 p-0 border-[1.5px] pb-rounded"
        style={{
          borderColor: "var(--pb-color-border)",
          background: "var(--pb-color-surface)",
        }}
        align="start"
        data-testid={`${testid}-popup`}
      >
        <div
          className="p-2 border-b-[1.5px] flex items-center gap-2"
          style={{ borderColor: "var(--pb-color-border)" }}
        >
          <Search className="w-4 h-4 pb-text-muted" />
          <input
            data-testid={`${testid}-search`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === "ar" ? "ابحث عن الدولة..." : "Search country..."}
            className="flex-1 outline-none bg-transparent text-sm pb-text-fg"
            autoFocus
          />
        </div>
        <div className="max-h-72 overflow-y-auto">
          {Object.entries(grouped).map(([region, list]) =>
            list.length === 0 ? null : (
              <div key={region}>
                <div
                  className="px-3 py-1.5 text-[10px] font-bold tracking-widest uppercase pb-text-gold sticky top-0"
                  style={{ background: "var(--pb-color-surface)" }}
                >
                  {REGION_LABELS[lang][region]}
                </div>
                {list.map((c) => {
                  const isActive = c.dial === value;
                  return (
                    <button
                      type="button"
                      key={c.code}
                      data-testid={`${testid}-item-${c.code}`}
                      onClick={() => select(c)}
                      className={`w-full px-3 py-2 flex items-center gap-3 hover:bg-[var(--pb-color-background)] transition-colors text-start ${
                        isActive ? "bg-[var(--pb-color-background)]" : ""
                      }`}
                    >
                      <span className="text-xl">{c.flag}</span>
                      <span className="flex-1 text-sm pb-text-fg">
                        {lang === "ar" ? c.name_ar : c.name_en}
                      </span>
                      <span className="text-xs pb-text-muted font-mono">{c.dial}</span>
                    </button>
                  );
                })}
              </div>
            )
          )}
          {COUNTRIES.length > 0 && Object.values(grouped).every((l) => l.length === 0) && (
            <div className="p-6 text-center text-sm pb-text-muted">
              {lang === "ar" ? "لا توجد نتائج" : "No results"}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
