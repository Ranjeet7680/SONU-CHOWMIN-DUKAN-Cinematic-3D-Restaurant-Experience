"use client";

import type { MenuItem } from "@/data/menu";

interface ProductNavigatorProps {
  items: MenuItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onSkipToMenu: () => void;
}

export function ProductNavigator({
  items,
  activeIndex,
  onSelect,
  onSkipToMenu,
}: ProductNavigatorProps) {
  return (
    <aside
      aria-label="Interactive dish index"
      className="hidden flex-col items-end justify-center gap-2 lg:flex"
    >
      <span className="mb-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#D4AF37]">
        Menu Index
      </span>
      <ul className="space-y-1.5 text-right">
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          const num = String(idx + 1).padStart(2, "0");
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelect(idx)}
                className={`group inline-flex items-center gap-2.5 py-0.5 text-xs transition ${
                  isActive
                    ? "font-semibold text-[#FFD166]"
                    : "text-[#B8BDC7]/65 hover:text-[#FFF5DF]"
                }`}
              >
                <span
                  className={`transition-all ${
                    isActive ? "opacity-100" : "opacity-75 group-hover:opacity-100"
                  }`}
                >
                  {item.name}
                </span>
                <span
                  className={`font-mono text-[10px] ${
                    isActive ? "text-[#D4AF37]" : "text-[#B8BDC7]/40"
                  }`}
                >
                  {num}
                </span>
                <span
                  aria-hidden="true"
                  className={`h-[1.5px] transition-all duration-300 ${
                    isActive
                      ? "w-6 bg-[#FFD166]"
                      : "w-2 bg-[#D4AF37]/25 group-hover:w-4"
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={onSkipToMenu}
        className="mt-4 border border-[#D4AF37]/35 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B8BDC7] transition hover:border-[#FFD166] hover:text-[#FFD166]"
      >
        Skip to Menu
      </button>
    </aside>
  );
}
