"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cartStore";

export function MicroInteractions() {
  const toast = useCartStore((s) => s.lastAddedToast);
  const clearToast = useCartStore((s) => s.clearToast);
  const openCart = useCartStore((s) => s.openCart);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [cursor, setCursor] = useState<{ x: number; y: number; visible: boolean }>({
    x: -100,
    y: -100,
    visible: false,
  });

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;

    const onMove = (e: MouseEvent) => {
      setCursor({ x: e.clientX, y: e.clientY, visible: true });
    };
    const onLeave = () => setCursor((c) => ({ ...c, visible: false }));

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => clearToast(), 2800);
    return () => window.clearTimeout(id);
  }, [toast, clearToast]);

  return (
    <>
      {/* Top Scroll Progress Indicator */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent"
      >
        <div
          className="h-full bg-gradient-to-r from-[#D4AF37] via-[#FFD166] to-[#FF8214] transition-[width] duration-75"
          style={{ width: `${scrollProgress * 100}%` }}
        />
      </div>

      {/* Subtle Desktop Gold Cursor Follower */}
      {cursor.visible && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-50 hidden h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D4AF37]/45 bg-[#FFD166]/5 transition-transform duration-100 ease-out lg:block"
          style={{
            transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0) translate(-50%, -50%)`,
          }}
        />
      )}

      {/* Toast Notification on Cart Add */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed right-4 bottom-20 z-50 flex items-center gap-3 border border-[#D4AF37]/50 bg-[#061426]/95 px-4 py-3 text-sm text-[#FFF5DF] shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-md lg:bottom-6"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FFD166]" />
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => {
                clearToast();
                openCart();
              }}
              className="ml-2 inline-flex items-center gap-1 border border-[#D4AF37]/50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#FFD166] hover:bg-[#D4AF37]/15"
            >
              <ShoppingBag className="h-3 w-3" />
              Cart
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
