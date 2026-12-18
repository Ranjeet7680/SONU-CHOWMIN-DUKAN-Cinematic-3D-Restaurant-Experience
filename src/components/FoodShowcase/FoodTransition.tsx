"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Box, ShoppingBag } from "lucide-react";
import type { MenuItem, PortionKey } from "@/data/menu";
import { useCartStore } from "@/store/cartStore";
import { formatINR, getPortionOption } from "@/utils/pricing";

interface FoodTransitionProps {
  item: MenuItem;
  index: number;
  total: number;
}

export function FoodTransition({ item, index, total }: FoodTransitionProps) {
  const addItem = useCartStore((s) => s.addItem);
  const openViewer = useCartStore((s) => s.openViewer);
  const [portionKey, setPortionKey] = useState<PortionKey>(item.portionOptions[0].key);

  useEffect(() => {
    setPortionKey(item.portionOptions[0].key);
  }, [item]);

  const activePortion = getPortionOption(item, portionKey);
  const itemNum = String(index + 1).padStart(2, "0");
  const totalNum = String(total).padStart(2, "0");

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={item.id}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -14 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 max-w-md"
      >
        {/* Animated Item Counter */}
        <div className="flex items-center gap-3">
          <span className="font-serif text-3xl font-light text-[#FFD166]">
            {itemNum}
          </span>
          <span className="text-xs font-mono text-[#B8BDC7]/70">/ {totalNum}</span>
          <span className="h-[1px] w-8 bg-[#D4AF37]/40" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D4AF37]">
            {item.categoryLabel}
          </span>
        </div>

        {/* Product Name */}
        <h3 className="mt-2 font-display text-4xl leading-[1.02] font-bold text-[#FFF5E1] sm:text-5xl">
          {item.name}
        </h3>

        {/* Description */}
        <p className="mt-3 text-sm leading-relaxed text-[#B8BDC7] sm:text-base">
          {item.description}
        </p>

        {/* Price & Portion Selector */}
        <div className="mt-5">
          {item.portionOptions.length > 1 ? (
            <div className="flex flex-wrap gap-2">
              {item.portionOptions.map((opt) => {
                const active = opt.key === activePortion.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setPortionKey(opt.key)}
                    className={`border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                      active
                        ? "border-[#FFD166] bg-[#D4AF37] text-[#03070D]"
                        : "border-[#D4AF37]/30 bg-[#061426]/80 text-[#FFF5DF] hover:border-[#D4AF37]"
                    }`}
                  >
                    {opt.label} {formatINR(opt.price)}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="font-display text-3xl font-bold text-[#FFD166]">
              {formatINR(activePortion.price)}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            data-cursor="order"
            onClick={() => addItem(item, activePortion.key, 1)}
            className="inline-flex items-center gap-2 border border-[#D4AF37] bg-[#D4AF37] px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#03070D] transition active:scale-[0.98] hover:bg-[#FFD166]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Add to Cart • {formatINR(activePortion.price)}</span>
          </button>

          <button
            type="button"
            data-cursor="explore"
            onClick={() => openViewer(item.id)}
            className="inline-flex items-center gap-2 border border-[#D4AF37]/45 bg-[#061426]/80 px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFD166] transition hover:border-[#FFD166] hover:bg-[#D4AF37]/15"
          >
            <Box className="h-3.5 w-3.5" />
            <span>Explore in 3D</span>
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
