"use client";

import { Plus, Box } from "lucide-react";
import { MENU_ITEMS, type MenuCategoryId } from "@/data/menu";
import { useCartStore } from "@/store/cartStore";
import { formatINR } from "@/utils/pricing";

const GROUPS: Array<{ id: MenuCategoryId; title: string }> = [
  { id: "chowmin", title: "01. Chowmin" },
  { id: "special", title: "02. Special Chowmin" },
  { id: "rolls", title: "03. Rolls" },
  { id: "starters", title: "04. Starters" },
];

export function CompactPriceList({ activeFilter }: { activeFilter: "all" | MenuCategoryId }) {
  const addItem = useCartStore((s) => s.addItem);
  const openViewer = useCartStore((s) => s.openViewer);

  const visibleGroups =
    activeFilter === "all"
      ? GROUPS
      : GROUPS.filter((g) => g.id === activeFilter);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {visibleGroups.map((group) => {
        const items = MENU_ITEMS.filter((item) => item.category === group.id);
        return (
          <div
            key={group.id}
            className="border border-[#D4AF37]/25 bg-[#061426]/75 p-6 sm:p-8"
          >
            <h3 className="font-display text-2xl font-bold tracking-wide text-[#FFD166]">
              {group.title}
            </h3>
            <div className="mt-5 divide-y divide-[#D4AF37]/15">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-serif text-xl font-semibold text-[#FFF5DF]">
                        {item.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => openViewer(item.id)}
                        aria-label={`View ${item.name} in 3D`}
                        className="inline-flex items-center gap-1 border border-[#D4AF37]/30 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#FFD166] hover:border-[#FFD166]"
                      >
                        <Box className="h-3 w-3" />
                        3D
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-[#B8BDC7]">
                      {item.configurableIngredients.join(" • ")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.portionOptions.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => addItem(item, opt.key, 1)}
                        className="inline-flex items-center gap-1.5 border border-[#D4AF37]/40 bg-[#0C1C32] px-3 py-1.5 text-xs font-semibold text-[#FFF5DF] transition hover:border-[#FFD166] hover:bg-[#D4AF37] hover:text-[#03070D]"
                      >
                        <span>
                          {opt.key === "single" ? "" : `${opt.label} `}
                          {formatINR(opt.price)}
                        </span>
                        <Plus className="h-3 w-3" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
