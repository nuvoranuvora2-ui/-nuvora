import React from "react";
import { useApp } from "@/contexts/AppContext";

export default function Marquee({ messageAr, messageEn }) {
  const { lang } = useApp();
  const msg = lang === "ar" ? messageAr : messageEn;
  return (
    <div className="bg-black text-white py-3 overflow-hidden border-y-2 border-black">
      <div className="pb-marquee-track flex whitespace-nowrap gap-12 text-sm tracking-widest font-bold">
        <span>{msg}</span>
        <span>{msg}</span>
      </div>
    </div>
  );
}
