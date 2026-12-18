"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  MessageCircle,
  ShoppingBag,
  WifiOff,
  Flame,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useStoreStatus } from "@/hooks/useStoreStatus";

export function AnimatedToast() {
  const toast = useCartStore((s) => s.toast);
  const clearToast = useCartStore((s) => s.clearToast);
  const pushToast = useCartStore((s) => s.pushToast);
  const openCart = useCartStore((s) => s.openCart);
  const status = useStoreStatus();

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => clearToast(), 3400);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  // Network offline/online notifications
  useEffect(() => {
    const onOffline = () =>
      pushToast("Connection lost. Please try again.", undefined, "warn");
    window.addEventListener("offline", onOffline);
    return () => window.removeEventListener("offline", onOffline);
  }, [pushToast]);

  // Gentle initial store status welcome after intro settles
  useEffect(() => {
    const timer = window.setTimeout(() => {
      pushToast(
        status.isOpen
          ? "The wok is hot. Ready to order?"
          : "We open at 4 PM. See you soon!",
        status.label,
        status.isOpen ? "gold" : "info"
      );
    }, 3800);
    return () => window.clearTimeout(timer);
    // Only on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const icon =
    toast?.tone === "whatsapp" ? (
      <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" />
    ) : toast?.tone === "warn" ? (
      <WifiOff className="h-4 w-4 shrink-0 text-[#FF8214]" />
    ) : toast?.tone === "info" ? (
      <Flame className="h-4 w-4 shrink-0 text-[#D4AF37]" />
    ) : (
      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FFD166]" />
    );

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.96 }}
          className="fixed top-20 right-3 left-3 z-50 mx-auto flex max-w-sm items-center gap-3 border border-[#D4AF37]/50 bg-[#080B10]/95 px-4 py-3 text-sm text-[#FFF5E1] shadow-[0_14px_42px_rgba(0,0,0,0.8)] backdrop-blur-md lg:top-auto lg:right-6 lg:bottom-6 lg:left-auto"
        >
          {icon}
          <div className="flex-1">
            <p className="font-medium leading-snug text-[#FFF5E1]">
              {toast.message}
            </p>
            {toast.subtext && (
              <p className="mt-0.5 text-xs text-[#B8BDC7]">{toast.subtext}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              clearToast();
              openCart();
            }}
            className="inline-flex shrink-0 items-center gap-1 border border-[#D4AF37]/45 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#FFD166] hover:bg-[#D4AF37]/15"
          >
            <ShoppingBag className="h-3 w-3" />
            Cart
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
