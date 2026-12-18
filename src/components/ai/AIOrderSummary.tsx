"use client";

import { MessageCircle, Trash2 } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import {
  calculateCartSubtotal,
  calculateLineTotal,
  formatINR,
} from "@/utils/pricing";

export function AIOrderSummary({
  requiresConfirmation,
  light = false,
}: {
  requiresConfirmation?: "clear_cart" | "prepare_whatsapp";
  light?: boolean;
}) {
  const items = useCartStore((s) => s.items);
  const openCheckout = useCartStore((s) => s.openCheckout);
  const clearCart = useCartStore((s) => s.clearCart);
  const subtotal = calculateCartSubtotal(items);

  if (requiresConfirmation === "clear_cart") {
    return (
      <div className="mt-3 flex items-center gap-2 border border-rose-400/40 bg-rose-950/30 p-3">
        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-1.5 bg-rose-500 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Confirm Clear Cart</span>
        </button>
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <div
      className={`mt-3 border p-3.5 ${
        light
          ? "border-[#D4AF37]/50 bg-[#FFF8EB] text-[#061426]"
          : "border-[#D4AF37]/35 bg-[#03070D]/90 text-[#FFF5DF]"
      }`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-widest text-[#D4AF37]">
        Order Summary
      </p>
      <ul className="mt-2 space-y-1 text-xs">
        {items.map((item) => (
          <li key={item.key} className="flex justify-between gap-2">
            <span>
              {item.name}
              {item.portionKey !== "single" ? ` (${item.portionLabel})` : ""} ×{" "}
              {item.quantity}
            </span>
            <span className="font-semibold">
              {formatINR(calculateLineTotal(item.unitPrice, item.quantity))}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-2.5 flex items-center justify-between border-t border-[#D4AF37]/20 pt-2">
        <span className="text-xs font-semibold uppercase">Total</span>
        <span className="font-display text-lg font-bold text-[#D4AF37]">
          {formatINR(subtotal)}
        </span>
      </div>
      <button
        type="button"
        onClick={openCheckout}
        className="mt-3 flex w-full items-center justify-center gap-2 bg-[#25D366] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#03070D]"
      >
        <MessageCircle className="h-3.5 w-3.5" />
        <span>Review &amp; Send on WhatsApp</span>
      </button>
    </div>
  );
}
