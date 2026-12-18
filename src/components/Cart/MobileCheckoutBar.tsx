"use client";

import { ShoppingBag, ArrowRight } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import {
  calculateCartCount,
  calculateCartSubtotal,
  formatINR,
} from "@/utils/pricing";

export function MobileCheckoutBar() {
  const items = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  const openCheckout = useCartStore((s) => s.openCheckout);

  const count = calculateCartCount(items);
  const subtotal = calculateCartSubtotal(items);

  if (count === 0) return null;

  return (
    <div className="fixed right-3 bottom-[calc(3.9rem+env(safe-area-inset-bottom))] left-3 z-30 flex items-center justify-between border border-[#D4AF37]/60 bg-[#080B10]/95 px-4 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.85)] backdrop-blur-md lg:hidden">
      <button
        type="button"
        onClick={openCart}
        className="flex items-center gap-3 text-left"
      >
        <div className="flex h-9 w-9 items-center justify-center bg-[#D4AF37] text-[#03070D]">
          <ShoppingBag className="h-4 w-4" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FFF5DF]">
            {count} {count === 1 ? "Item" : "Items"}
          </p>
          <p className="font-display text-lg font-bold text-[#FFD166]">
            {formatINR(subtotal)}
          </p>
        </div>
      </button>

      <button
        type="button"
        onClick={openCheckout}
        className="inline-flex items-center gap-2 bg-[#25D366] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#03070D]"
      >
        <span>Order</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
