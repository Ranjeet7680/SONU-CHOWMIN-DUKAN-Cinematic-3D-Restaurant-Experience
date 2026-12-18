"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Box, Plus, Minus, ShoppingBag } from "lucide-react";
import type { MenuItem, PortionKey } from "@/data/menu";
import { useCartStore } from "@/store/cartStore";
import { formatINR, getPortionOption } from "@/utils/pricing";

interface ProductCardProps {
  item: MenuItem;
  index: number;
}

const DIETARY_BADGE: Record<MenuItem["dietary"], { label: string; dotClass: string }> = {
  veg: { label: "Veg", dotClass: "bg-emerald-400" },
  egg: { label: "Egg", dotClass: "bg-amber-400" },
  "non-veg": { label: "Non-Veg", dotClass: "bg-rose-500" },
  unconfirmed: { label: "House Variant", dotClass: "bg-[#D4AF37]" },
};

export function ProductCard({ item, index }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const openViewer = useCartStore((s) => s.openViewer);
  const triggerFlyToCart = useCartStore((s) => s.triggerFlyToCart);

  const [portionKey, setPortionKey] = useState<PortionKey>(item.portionOptions[0].key);
  const [quantity, setQuantity] = useState(1);

  const activePortion = getPortionOption(item, portionKey);
  const badge = DIETARY_BADGE[item.dietary];

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
      className="group relative flex flex-col justify-between border border-[#D4AF37]/20 bg-[#061426]/65 p-5 transition-all duration-500 hover:border-[#FFD166]/75 hover:bg-[#0C1C32]/75 hover:shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:p-6"
    >
      {/* Top Category & Dietary Row */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
          {item.categoryLabel}
        </span>
        <span className="inline-flex items-center gap-1.5 border border-[#D4AF37]/25 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#B8BDC7]">
          <span className={`h-1.5 w-1.5 rounded-full ${badge.dotClass}`} />
          {badge.label}
        </span>
      </div>

      {/* Floating Dish Presentation with 3D-like Hover Tilt & Steam Glow */}
      <div className="relative my-5 flex h-60 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.12)_0%,transparent_70%)]">
        {/* Expanding contact shadow */}
        <div
          aria-hidden="true"
          className="absolute bottom-3 h-5 w-40 rounded-full bg-black/75 blur-md transition-transform duration-500 group-hover:scale-x-125 group-hover:bg-black/90"
        />

        {/* Animated subtle rising steam wisps */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-4 left-1/2 h-16 w-24 -translate-x-1/2 rounded-full bg-[#FFF5DF]/[0.06] blur-xl transition-transform duration-700 group-hover:-translate-y-3 group-hover:scale-125"
        />

        <div className="relative h-52 w-52 overflow-hidden rounded-full border border-[#D4AF37]/30 transition-all duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-105 group-hover:rotate-[12deg] group-hover:border-[#FFD166]/65 sm:h-56 sm:w-56">
          <Image
            src={item.imagePath}
            alt={`${item.name} — Sonu Chowmin Dukan`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 240px, 260px"
          />
        </div>

        {/* Floating Price Tag Reveal */}
        <div className="absolute right-1 bottom-2 border border-[#D4AF37]/45 bg-[#03070D]/90 px-3 py-1 backdrop-blur-sm transition-transform duration-300 group-hover:scale-105">
          <span className="font-display text-xl font-bold text-[#FFD166]">
            {formatINR(activePortion.price)}
          </span>
        </div>
      </div>

      {/* Title & Description */}
      <div>
        <h3 className="font-display text-2xl font-bold tracking-tight text-[#FFF5DF] sm:text-[26px]">
          {item.name}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#B8BDC7]">
          {item.description}
        </p>
        {item.variantNote && (
          <p className="mt-2 text-[11px] italic text-[#FFD166]/90">
            {item.variantNote}
          </p>
        )}
      </div>

      {/* Portion Selector + Quantity + Actions */}
      <div className="mt-5 space-y-3 border-t border-[#D4AF37]/15 pt-4">
        {item.portionOptions.length > 1 ? (
          <div className="grid grid-cols-2 gap-2" role="group" aria-label={`Portion options for ${item.name}`}>
            {item.portionOptions.map((opt) => {
              const active = opt.key === activePortion.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPortionKey(opt.key)}
                  className={`border px-3 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                    active
                      ? "border-[#FFD166] bg-[#D4AF37] text-[#03070D]"
                      : "border-[#D4AF37]/30 bg-[#03070D]/60 text-[#FFF5DF] hover:border-[#D4AF37]"
                  }`}
                >
                  {opt.label} • {formatINR(opt.price)}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center justify-between border border-[#D4AF37]/20 bg-[#03070D]/40 px-3 py-2 text-xs text-[#B8BDC7]">
            <span className="uppercase tracking-wider">Portion</span>
            <span className="font-semibold text-[#FFF5DF]">
              {activePortion.label} • {formatINR(activePortion.price)}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* Quantity Control */}
          <div className="flex items-center border border-[#D4AF37]/30 bg-[#03070D]/70">
            <button
              type="button"
              aria-label={`Decrease quantity for ${item.name}`}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-2.5 text-[#B8BDC7] hover:text-[#FFD166]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-7 text-center text-xs font-bold text-[#FFF5DF]">
              {quantity}
            </span>
            <button
              type="button"
              aria-label={`Increase quantity for ${item.name}`}
              onClick={() => setQuantity((q) => q + 1)}
              className="p-2.5 text-[#B8BDC7] hover:text-[#FFD166]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Add to Cart */}
          <button
            type="button"
            data-cursor="order"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              triggerFlyToCart(
                item.imagePath,
                rect.left + rect.width / 2,
                rect.top + rect.height / 2
              );
              addItem(item, activePortion.key, quantity);
            }}
            className="flex flex-1 items-center justify-center gap-2 border border-[#D4AF37] bg-[#D4AF37] px-3 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#03070D] transition active:scale-[0.98] hover:bg-[#FFD166]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>

          {/* View in 3D */}
          <button
            type="button"
            data-cursor="explore"
            onClick={() => openViewer(item.id)}
            aria-label={`View ${item.name} in 3D`}
            className="inline-flex items-center justify-center gap-1.5 border border-[#D4AF37]/45 bg-[#03070D]/80 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#FFD166] transition hover:border-[#FFD166] hover:bg-[#D4AF37]/15"
          >
            <Box className="h-3.5 w-3.5" />
            <span>View in 3D</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
