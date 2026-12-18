"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { X, Plus, Minus, Trash2, ShoppingBag, MessageCircle } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import {
  calculateCartCount,
  calculateCartSubtotal,
  calculateLineTotal,
  formatINR,
} from "@/utils/pricing";

export function CartDrawer() {
  const items = useCartStore((s) => s.items);
  const isOpen = useCartStore((s) => s.isCartOpen);
  const closeCart = useCartStore((s) => s.closeCart);
  const openCheckout = useCartStore((s) => s.openCheckout);
  const incrementItem = useCartStore((s) => s.incrementItem);
  const decrementItem = useCartStore((s) => s.decrementItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  const count = calculateCartCount(items);
  const subtotal = calculateCartSubtotal(items);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeCart]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          className="fixed inset-0 z-50 flex justify-end"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#D4AF37]/30 bg-[#061426] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#D4AF37]/20 px-6 py-5">
              <div>
                <h2
                  id="cart-drawer-title"
                  className="font-display text-2xl font-bold text-[#FFF5DF]"
                >
                  Your Order
                </h2>
                <p className="text-xs tracking-wider text-[#B8BDC7]">
                  {count} {count === 1 ? "item" : "items"} selected • No hidden fees
                </p>
              </div>
              <button
                type="button"
                aria-label="Close cart"
                onClick={closeCart}
                className="flex h-10 w-10 items-center justify-center border border-[#D4AF37]/30 text-[#FFF5DF] hover:border-[#FFD166] hover:text-[#FFD166]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D4AF37]/30 bg-[#0C1C32] text-[#FFD166]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 font-display text-xl text-[#FFF5DF]">
                    Your next favourite dish is waiting.
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-[#B8BDC7]">
                    Add steaming chowmin, crispy lachha rolls, or starters from our menu to place a WhatsApp order.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeCart();
                      document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="mt-6 border border-[#D4AF37] bg-[#D4AF37] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#03070D]"
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#D4AF37]/15">
                  {items.map((item) => {
                    const lineTotal = calculateLineTotal(item.unitPrice, item.quantity);
                    const showPortion =
                      item.portionKey === "half" || item.portionKey === "full";
                    return (
                      <li key={item.key} className="flex gap-4 py-4">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#D4AF37]/30">
                          <Image
                            src={item.imagePath}
                            alt={item.name}
                            fill
                            className="object-cover"
                            sizes="64px"
                          />
                        </div>

                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-serif text-lg font-semibold text-[#FFF5DF]">
                                {item.name}
                              </h3>
                              {showPortion && (
                                <span className="text-xs uppercase tracking-wider text-[#D4AF37]">
                                  {item.portionLabel} ({formatINR(item.unitPrice)})
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => removeItem(item.key)}
                              className="p-1 text-[#B8BDC7] hover:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center border border-[#D4AF37]/30 bg-[#03070D]/60">
                              <button
                                type="button"
                                aria-label={`Decrease ${item.name}`}
                                onClick={() => decrementItem(item.key)}
                                className="p-1.5 text-[#FFF5DF] hover:text-[#FFD166]"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-7 text-center text-xs font-bold text-[#FFF5DF]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase ${item.name}`}
                                onClick={() => incrementItem(item.key)}
                                className="p-1.5 text-[#FFF5DF] hover:text-[#FFD166]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="font-display text-lg font-bold text-[#FFD166]">
                              {formatINR(lineTotal)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#D4AF37]/25 bg-[#03070D]/80 px-6 py-5">
                <div className="flex items-center justify-between text-sm text-[#B8BDC7]">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-[#B8BDC7]">
                  <span>Packaging / Hidden Fees</span>
                  <span className="text-[#FFD166]">₹0</span>
                </div>
                <div className="mt-3 flex items-baseline justify-between border-t border-[#D4AF37]/15 pt-3">
                  <span className="text-sm font-semibold uppercase tracking-widest text-[#FFF5DF]">
                    Total Amount
                  </span>
                  <span className="font-display text-3xl font-bold text-[#FFD166]">
                    {formatINR(subtotal)}
                  </span>
                </div>

                <div className="mt-5 flex gap-3">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="border border-[#D4AF37]/30 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#B8BDC7] hover:border-rose-400/60 hover:text-rose-300"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={openCheckout}
                    className="flex flex-1 items-center justify-center gap-2 border border-[#25D366] bg-[#25D366] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#03070D] transition hover:brightness-110"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Proceed to WhatsApp</span>
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
