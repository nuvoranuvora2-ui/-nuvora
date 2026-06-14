import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { TrendingUp, ShoppingBag, Package, Users, DollarSign } from "lucide-react";

export default function AnalyticsTab() {
  const { lang } = useApp();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/admin/analytics").then(({ data }) => setData(data)).catch(() => {});
  }, []);

  if (!data) {
    return <div className="p-10 text-center pb-text-muted">Loading analytics...</div>;
  }

  const labels = {
    ar: {
      revenue: "إجمالي المبيعات",
      orders: "الطلبات",
      products: "المنتجات",
      users: "العملاء",
      today: "اليوم",
      week: "آخر 7 أيام",
      month: "آخر 30 يوم",
      daily_sales: "المبيعات اليومية (آخر 7 أيام)",
      top_products: "الأكثر مبيعاً",
      qty: "الكمية",
      rev: "الإيراد",
      no_data: "لا توجد بيانات بعد — أضف بعض الطلبات لرؤية الإحصائيات",
      status_breakdown: "حالة الطلبات",
      currency: "ر.ق",
    },
    en: {
      revenue: "Total Revenue",
      orders: "Orders",
      products: "Products",
      users: "Customers",
      today: "Today",
      week: "Last 7 Days",
      month: "Last 30 Days",
      daily_sales: "Daily Sales (Last 7 Days)",
      top_products: "Top Sellers",
      qty: "Qty",
      rev: "Revenue",
      no_data: "No data yet — place some orders to see analytics",
      status_breakdown: "Order Status",
      currency: "QAR",
    },
  };
  const L = labels[lang];
  const hasData = data.totals.orders > 0;

  return (
    <div className="space-y-6" data-testid="analytics-tab">
      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Kpi
          testid="kpi-revenue"
          icon={DollarSign}
          label={L.revenue}
          value={`${Math.round(data.totals.revenue).toLocaleString()} ${L.currency}`}
          accent
        />
        <Kpi testid="kpi-orders" icon={ShoppingBag} label={L.orders} value={data.totals.orders} />
        <Kpi testid="kpi-products" icon={Package} label={L.products} value={data.totals.products} />
        <Kpi testid="kpi-users" icon={Users} label={L.users} value={data.totals.users} />
      </div>

      {/* Time-window cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <WindowCard label={L.today} revenue={data.today.revenue} orders={data.today.orders} currency={L.currency} testid="window-today" />
        <WindowCard label={L.week} revenue={data.week.revenue} orders={data.week.orders} currency={L.currency} testid="window-week" />
        <WindowCard label={L.month} revenue={data.month.revenue} orders={data.month.orders} currency={L.currency} testid="window-month" />
      </div>

      {/* Daily sales chart + Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 pb-card p-5" data-testid="chart-daily-sales">
          <h3 className="pb-display text-xl font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 pb-text-gold" />
            {L.daily_sales}
          </h3>
          {hasData ? (
            <div style={{ width: "100%", height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={data.daily_series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#0A0A0A" opacity={0.1} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(s) => s.slice(5)}
                    stroke="#0A0A0A"
                    style={{ fontSize: 11 }}
                  />
                  <YAxis stroke="#0A0A0A" style={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--pb-color-primary)",
                      color: "var(--pb-color-primary-foreground)",
                      border: "1.5px solid var(--pb-color-accent)",
                      borderRadius: "12px",
                    }}
                    formatter={(v) => [`${Math.round(v)} ${L.currency}`, L.revenue]}
                  />
                  <Bar dataKey="total" fill="#C9A961" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-20 text-center pb-text-muted">{L.no_data}</p>
          )}
        </div>

        <div className="pb-card p-5" data-testid="chart-status">
          <h3 className="pb-display text-xl font-bold mb-4">{L.status_breakdown}</h3>
          {Object.keys(data.by_status).length === 0 ? (
            <p className="text-sm pb-text-muted">—</p>
          ) : (
            <div className="space-y-2">
              {Object.entries(data.by_status).map(([status, count]) => (
                <div
                  key={status}
                  className="flex items-center justify-between p-2 pb-rounded-sm"
                  style={{ background: "var(--pb-color-background)" }}
                  data-testid={`status-${status}`}
                >
                  <span className="text-sm font-bold uppercase tracking-widest">{status}</span>
                  <span className="text-sm pb-text-gold font-bold">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top products */}
      <div className="pb-card p-5" data-testid="top-products">
        <h3 className="pb-display text-xl font-bold mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 pb-text-gold" />
          {L.top_products}
        </h3>
        {data.top_products.length === 0 ? (
          <p className="text-sm pb-text-muted py-6 text-center">{L.no_data}</p>
        ) : (
          <div className="space-y-2">
            {data.top_products.map((p, i) => (
              <div
                key={p.product_id}
                className="flex items-center gap-3 p-2 pb-rounded-sm border-[1.5px]"
                style={{
                  borderColor: "var(--pb-color-border)",
                  background: "var(--pb-color-surface)",
                }}
                data-testid={`top-product-${i}`}
              >
                <span
                  className="w-7 h-7 flex items-center justify-center text-xs font-bold pb-bg-gold pb-rounded-sm"
                  style={{ color: "var(--pb-color-accent-foreground)" }}
                >
                  {i + 1}
                </span>
                {p.image_url && (
                  <img
                    src={p.image_url}
                    alt=""
                    className="w-10 h-12 object-cover pb-rounded-sm border-[1.5px]"
                    style={{ borderColor: "var(--pb-color-border)" }}
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">
                    {lang === "ar" ? p.name_ar : p.name_en}
                  </p>
                  <p className="text-xs pb-text-muted">
                    {L.qty}: {p.quantity} · {L.rev}: {Math.round(p.revenue)} {L.currency}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, accent, testid }) {
  return (
    <div
      data-testid={testid}
      className="pb-card p-4 flex flex-col gap-2"
      style={accent ? { borderColor: "var(--pb-color-accent)" } : undefined}
    >
      <div className="flex items-center gap-2">
        <Icon className={`w-4 h-4 ${accent ? "pb-text-gold" : "pb-text-muted"}`} />
        <span className="text-[11px] tracking-widest uppercase pb-text-muted font-bold">{label}</span>
      </div>
      <span className="pb-display text-2xl font-bold">{value}</span>
    </div>
  );
}

function WindowCard({ label, revenue, orders, currency, testid }) {
  return (
    <div data-testid={testid} className="pb-card p-5">
      <p className="text-[11px] tracking-widest uppercase pb-text-muted font-bold mb-2">{label}</p>
      <p className="pb-display text-3xl font-bold">
        {Math.round(revenue).toLocaleString()} <span className="text-base pb-text-gold">{currency}</span>
      </p>
      <p className="text-sm pb-text-muted mt-1">{orders} orders</p>
    </div>
  );
}
