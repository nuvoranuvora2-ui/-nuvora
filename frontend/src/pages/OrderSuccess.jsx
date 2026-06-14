import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

export default function OrderSuccess() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang } = useApp();
  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center" data-testid="order-success">
      <CheckCircle2 className="w-20 h-20 mx-auto mb-6 text-black" />
      <h1 className="pb-display text-3xl sm:text-4xl font-bold mb-3">
        {t(lang, "order_success")}
      </h1>
      <p className="text-black/60 mb-2 text-sm tracking-widest">
        #{id?.slice(0, 8)}
      </p>
      <button
        onClick={() => navigate("/")}
        className="mt-8 bg-black text-white h-12 px-8 font-bold tracking-widest"
      >
        {t(lang, "home")}
      </button>
    </div>
  );
}
