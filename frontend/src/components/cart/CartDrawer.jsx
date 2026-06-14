import React from "react";
import { useNavigate } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";

export default function CartDrawer() {
  const navigate = useNavigate();
  const {
    cartOpen,
    setCartOpen,
    cart,
    updateQty,
    removeFromCart,
    cartTotal,
    lang,
    isRTL,
  } = useApp();

  const goCheckout = () => {
    setCartOpen(false);
    navigate("/checkout");
  };

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side={isRTL ? "left" : "right"}
        className="bg-white border-2 border-black p-0 w-full sm:w-[440px] [&>button]:hidden flex flex-col"
        data-testid="cart-drawer"
      >
        <SheetHeader className="bg-black text-white p-4 border-b-2 border-black">
          <SheetTitle className="text-white flex items-center justify-between">
            <span className="pb-display tracking-widest flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              {t(lang, "cart")} ({cart.length})
            </span>
            <button
              data-testid="cart-close-btn"
              onClick={() => setCartOpen(false)}
              className="pb-3d-dark w-8 h-8"
            >
              <X className="w-4 h-4" />
            </button>
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto">
          {cart.length === 0 ? (
            <div className="p-10 text-center text-black/60 flex flex-col items-center gap-4 mt-10">
              <ShoppingBag className="w-16 h-16 text-black/30" />
              <p className="font-bold tracking-wide">{t(lang, "cart_empty")}</p>
            </div>
          ) : (
            <div className="divide-y divide-black">
              {cart.map((item) => (
                <div key={item.product_id} className="p-4 flex gap-3" data-testid={`cart-item-${item.product_id}`}>
                  <img
                    src={item.image_url}
                    alt={item.name_ar}
                    className="w-20 h-24 object-cover border-2 border-black flex-shrink-0"
                  />
                  <div className="flex-1 flex flex-col">
                    <h4 className="font-bold text-sm">
                      {lang === "ar" ? item.name_ar : item.name_en}
                    </h4>
                    <p className="text-sm text-black/70 mt-1">
                      {item.price.toFixed(0)} {t(lang, "currency")}
                    </p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border-2 border-black">
                        <button
                          data-testid={`cart-dec-${item.product_id}`}
                          onClick={() => updateQty(item.product_id, item.quantity - 1)}
                          className="w-8 h-8 hover:bg-black hover:text-white"
                        >
                          <Minus className="w-3 h-3 mx-auto" />
                        </button>
                        <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                        <button
                          data-testid={`cart-inc-${item.product_id}`}
                          onClick={() => updateQty(item.product_id, item.quantity + 1)}
                          className="w-8 h-8 hover:bg-black hover:text-white"
                        >
                          <Plus className="w-3 h-3 mx-auto" />
                        </button>
                      </div>
                      <button
                        data-testid={`cart-remove-${item.product_id}`}
                        onClick={() => removeFromCart(item.product_id)}
                        className="text-black/50 hover:text-black"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t-2 border-black p-4 bg-white">
            <div className="flex justify-between items-center mb-4">
              <span className="font-bold tracking-widest">{t(lang, "cart_total")}</span>
              <span
                data-testid="cart-total"
                className="text-2xl font-bold pb-display"
              >
                {cartTotal.toFixed(0)} {t(lang, "currency")}
              </span>
            </div>
            <button
              data-testid="cart-checkout-btn"
              onClick={goCheckout}
              className="w-full bg-black text-white h-14 font-bold tracking-widest text-sm"
            >
              {t(lang, "checkout")}
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
