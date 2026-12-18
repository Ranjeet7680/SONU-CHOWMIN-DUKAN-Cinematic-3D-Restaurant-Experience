"use client";

import { useState } from "react";
import Image from "next/image";
import { Box, Minus, Plus, ShoppingBag, MessageCircle } from "lucide-react";
import type { MenuItem, PortionKey } from "@/data/menu";
import { useCartStore } from "@/store/cartStore";
import { formatINR, getPortionOption } from "@/utils/pricing";

export function FoodRecommendationCard({
  item,
  light = false,
}: {
  item: MenuItem;
  light?: boolean;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const openViewer = useCartStore((s) => s.openViewer);
  const openCheckout = useCartStore((s) => s.openCheckout);

  const [portionKey, setPortionKey] = useState<PortionKey>(
    item.portionOptions[0].key
  );
  const [quantity, setQuantity] = useState(1);

  const activePortion = getPortionOption(item, portionKey);

  return (
    <div
      className={`border p-3 transition ${
        light
          ? "border-[#D4AF37]/40 bg-[#FFF8EB] text-[#061426]"
          : "border-[#D4AF37]/30 bg-[#03070D]/90 text-[#FFF5DF]"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#D4AF37]/40">
          <Image
            src={item.imagePath}
            alt={item.name}
            fill
            className="object-cover"
            sizes="56px"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-base font-semibold">
            {item.name}
          </p>
          <p className="text-xs font-bold text-[#D4AF37]">
            {formatINR(activePortion.price * quantity)}
          </p>
        </div>
      </div>

      {item.portionOptions.length > 1 && (
        <div className="mt-2.5 flex gap-1.5">
          {item.portionOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setPortionKey(opt.key)}
              className={`flex-1 border px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                opt.key === activePortion.key
                  ? "border-[#FFD166] bg-[#D4AF37] text-[#03070D]"
                  : "border-[#D4AF37]/30 opacity-80"
              }`}
            >
              {opt.label} {formatINR(opt.price)}
            </button>
          ))}
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <div className="flex items-center border border-[#D4AF37]/30">
          <button
            type="button"
            aria-label={`Decrease ${item.name} quantity`}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="p-1.5 hover:text-[#D4AF37]"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="min-w-5 text-center text-xs font-bold">
            {quantity}
          </span>
          <button
            type="button"
            aria-label={`Increase ${item.name} quantity`}
            onClick={() => setQuantity((q) => q + 1)}
            className="p-1.5 hover:text-[#D4AF37]"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => openViewer(item.id)}
          className="inline-flex items-center gap-1 border border-[#D4AF37]/40 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#D4AF37] hover:bg-[#D4AF37]/10"
        >
          <Box className="h-3 w-3" />
          <span>3D</span>
        </button>

        <button
          type="button"
          onClick={() => addItem(item, activePortion.key, quantity)}
          className="inline-flex flex-1 items-center justify-center gap-1 border border-[#D4AF37] bg-[#D4AF37] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#03070D]"
        >
          <ShoppingBag className="h-3 w-3" />
          <span>Add</span>
        </button>

        <button
          type="button"
          onClick={() => {
            addItem(item, activePortion.key, quantity);
            openCheckout();
          }}
          className="inline-flex items-center gap-1 border border-[#25D366] bg-[#25D366] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#03070D]"
        >
          <MessageCircle className="h-3 w-3" />
          <span>Order</span>
        </button>
      </div>
    </div>
  );
}
