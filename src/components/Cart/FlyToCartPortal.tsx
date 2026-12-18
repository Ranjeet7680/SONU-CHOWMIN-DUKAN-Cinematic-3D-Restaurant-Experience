"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useCartStore } from "@/store/cartStore";

export function FlyToCartPortal() {
  const flyEvent = useCartStore((s) => s.flyEvent);
  const clearFlyToCart = useCartStore((s) => s.clearFlyToCart);
  const [target, setTarget] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!flyEvent) return;
    const cartBtn = document.querySelector('[data-cart-target="navbar"]');
    if (!cartBtn) {
      clearFlyToCart();
      return;
    }
    const rect = cartBtn.getBoundingClientRect();
    setTarget({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });

    const timer = window.setTimeout(() => {
      clearFlyToCart();
      setTarget(null);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [flyEvent, clearFlyToCart]);

  return (
    <AnimatePresence>
      {flyEvent && target && (
        <motion.div
          key={flyEvent.id}
          aria-hidden="true"
          initial={{
            position: "fixed",
            left: flyEvent.startX - 24,
            top: flyEvent.startY - 24,
            width: 48,
            height: 48,
            opacity: 1,
            scale: 1,
            zIndex: 60,
            pointerEvents: "none",
          }}
          animate={{
            left: target.x - 14,
            top: target.y - 14,
            width: 28,
            height: 28,
            opacity: 0.25,
            scale: 0.55,
          }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden rounded-full border-2 border-[#FFD166] shadow-[0_0_24px_rgba(212,175,55,0.65)]"
        >
          <Image
            src={flyEvent.imagePath}
            alt=""
            fill
            className="object-cover"
            sizes="48px"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
