import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import { COUNTRIES, getCountryByDial } from "@/lib/countries";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export default function Checkout() {
  const { lang, cart, cartTotal, clearCart, user } = useApp();
  const navigate = useNavigate();
  const [dial, setDial] = useState("+974");
  const [form, setForm] = useState({
    customer_name: user?.name || "",
    customer_phone: "",
    customer_email: user?.email || "",
    address: "",
    city: "",
    country: "Qatar",
    notes: "",
    payment_method: "cod",
  });
  const [loading, setLoading] = useState(false);
  const country = getCountryByDial(dial);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!cart.length) return toast.error(t(lang, "cart_empty"));
    setLoading(true);
    try {
      const { data } = await api.post("/orders", {
        ...form,
        customer_phone: `${dial}${form.customer_phone}`,
        items: cart.map((c) => ({ product_id: c.product_id, quantity: c.quantity })),
      });
      clearCart();
      toast.success(t(lang, "order_success"));
      navigate(`/order-success/${data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Order failed");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-black/60 mb-6">{t(lang, "cart_empty")}</p>
        <button onClick={() => navigate("/")} className="bg-black text-white px-6 h-12 font-bold tracking-widest">
          {t(lang, "home")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid md:grid-cols-2 gap-8" data-testid="checkout-form">
      <div>
        <h1 className="pb-display text-3xl sm:text-4xl font-bold mb-6 border-b-2 border-black pb-3">
          {t(lang, "checkout")}
        </h1>
        <div className="space-y-3">
          <Input testid="co-name" required placeholder={t(lang, "your_name")} value={form.customer_name} onChange={(v) => set("customer_name", v)} />
          <div className="flex gap-2 border-2 border-black">
            <Select value={dial} onValueChange={setDial}>
              <SelectTrigger className="w-32 rounded-none border-0 border-e-2 border-black h-12 focus:ring-0" data-testid="co-country-select">
                <SelectValue>
                  <span className="flex items-center gap-2">
                    <span className="text-lg">{country.flag}</span>
                    <span className="text-sm font-bold">{country.dial}</span>
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-white border-2 border-black rounded-none max-h-72">
                {COUNTRIES.map((c) => (
                  <SelectItem key={c.code} value={c.dial} className="rounded-none">
                    <span className="flex items-center gap-2">
                      <span className="text-lg">{c.flag}</span>
                      <span className="text-sm">{lang === "ar" ? c.name_ar : c.name_en}</span>
                      <span className="text-xs text-black/60">{c.dial}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <input
              data-testid="co-phone"
              required
              type="tel"
              placeholder={t(lang, "your_phone")}
              value={form.customer_phone}
              onChange={(e) => set("customer_phone", e.target.value)}
              className="flex-1 bg-transparent outline-none px-3"
            />
          </div>
          <Input testid="co-email" type="email" placeholder={t(lang, "your_email_opt")} value={form.customer_email} onChange={(v) => set("customer_email", v)} />
          <Input testid="co-address" required placeholder={t(lang, "address")} value={form.address} onChange={(v) => set("address", v)} />
          <div className="grid grid-cols-2 gap-3">
            <Input testid="co-city" required placeholder={t(lang, "city")} value={form.city} onChange={(v) => set("city", v)} />
            <Input testid="co-country" required placeholder={t(lang, "country")} value={form.country} onChange={(v) => set("country", v)} />
          </div>
          <textarea
            data-testid="co-notes"
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder={t(lang, "notes")}
            rows={3}
            className="w-full border-2 border-black p-3 outline-none bg-white"
          />
        </div>
      </div>

      <div>
        <h2 className="pb-display text-2xl font-bold mb-4 border-b-2 border-black pb-3">{t(lang, "cart")}</h2>
        <div className="border-2 border-black bg-white">
          {cart.map((c) => (
            <div key={c.product_id} className="flex gap-3 p-3 border-b border-black last:border-b-0">
              <img src={c.image_url} className="w-16 h-20 object-cover border border-black" alt="" />
              <div className="flex-1 text-sm">
                <p className="font-bold">{lang === "ar" ? c.name_ar : c.name_en}</p>
                <p className="text-black/60 mt-1">x{c.quantity}</p>
                <p className="font-bold mt-1">{Math.round(c.price * c.quantity)} {t(lang, "currency")}</p>
              </div>
            </div>
          ))}
          <div className="p-4 bg-black text-white flex justify-between font-bold tracking-widest">
            <span>{t(lang, "cart_total")}</span>
            <span data-testid="co-total">{Math.round(cartTotal)} {t(lang, "currency")}</span>
          </div>
        </div>
        <div className="mt-5 border-2 border-black p-4">
          <p className="font-bold tracking-widest text-sm mb-3">{t(lang, "payment_method")}</p>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="radio" checked readOnly className="w-4 h-4" />
            <span className="font-bold">{t(lang, "cod")}</span>
          </label>
        </div>
        <button
          data-testid="co-submit"
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white h-14 mt-5 font-bold tracking-widest text-sm disabled:opacity-50"
        >
          {t(lang, "confirm_order")}
        </button>
      </div>
    </form>
  );
}

function Input({ testid, ...rest }) {
  return (
    <input
      data-testid={testid}
      {...rest}
      onChange={(e) => rest.onChange(e.target.value)}
      className="w-full border-2 border-black h-12 px-3 outline-none bg-white"
    />
  );
}
