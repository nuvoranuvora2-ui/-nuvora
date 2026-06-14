import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";

export default function MyOrders() {
  const { user, lang, logout } = useApp();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }
    api.get("/orders/my").then(({ data }) => setOrders(data));
  }, [user, navigate]);

  if (!user) return null;
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-6 border-b-2 border-black pb-3">
        <div>
          <h1 className="pb-display text-3xl sm:text-4xl font-bold">{user.name}</h1>
          <p className="text-black/60 text-sm">{user.email || user.phone}</p>
        </div>
        <div className="flex gap-2">
          {user.is_admin && (
            <button
              data-testid="my-admin-btn"
              onClick={() => navigate("/admin")}
              className="bg-black text-white px-4 h-10 font-bold tracking-widest text-xs"
            >
              {t(lang, "admin_dashboard")}
            </button>
          )}
          <button
            data-testid="my-logout-btn"
            onClick={async () => { await logout(); navigate("/"); }}
            className="pb-3d px-4 h-10 font-bold tracking-widest text-xs"
          >
            {t(lang, "logout")}
          </button>
        </div>
      </div>
      <h2 className="pb-display text-2xl font-bold mb-4">{t(lang, "orders")}</h2>
      <div className="space-y-3">
        {orders.length === 0 ? (
          <p className="text-black/60">—</p>
        ) : (
          orders.map((o) => (
            <div key={o.id} className="border-2 border-black p-4 bg-white" data-testid={`order-${o.id}`}>
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-sm tracking-widest">#{o.id.slice(0, 8)}</span>
                <span className="bg-black text-white px-3 py-1 text-xs font-bold">{o.status}</span>
              </div>
              <div className="text-sm text-black/70">{o.items.length} {lang === "ar" ? "منتج" : "items"} · {Math.round(o.total)} {t(lang, "currency")}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
