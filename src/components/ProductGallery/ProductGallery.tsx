"use client";

import { useRef, useState } from "react";
import { LayoutGrid, List, ChevronLeft, ChevronRight } from "lucide-react";
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuCategoryId,
} from "@/data/menu";
import { ProductCard } from "@/components/ProductGallery/ProductCard";
import { CompactPriceList } from "@/components/Menu/CompactPriceList";

export function ProductGallery() {
  const [activeCategory, setActiveCategory] = useState<"all" | MenuCategoryId>("all");
  const [viewMode, setViewMode] = useState<"gallery" | "pricelist">("gallery");
  const swipeRef = useRef<HTMLDivElement>(null);

  const filteredItems =
    activeCategory === "all"
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === activeCategory);

  const scrollSwipe = (dir: "prev" | "next") => {
    if (!swipeRef.current) return;
    const width = swipeRef.current.clientWidth * 0.86;
    swipeRef.current.scrollBy({
      left: dir === "next" ? width : -width,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="menu"
      aria-labelledby="menu-section-heading"
      className="relative bg-[#03070D] py-20 sm:py-28"
    >
      <div id="gallery" className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#D4AF37]/20 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#D4AF37]">
              EXACT RESTAURANT MENU • 12 SIGNATURES
            </p>
            <h2
              id="menu-section-heading"
              className="mt-3 font-display text-[42px] leading-[1.02] font-bold text-[#FFF5DF] sm:text-[64px] lg:text-[78px]"
            >
              The 3D <span className="font-serif italic text-[#FFD166]">Menu.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Compact Price-List vs 3D Gallery Toggle */}
            <div
              role="group"
              aria-label="Menu view mode"
              className="inline-flex border border-[#D4AF37]/30 bg-[#061426] p-1"
            >
              <button
                type="button"
                onClick={() => setViewMode("gallery")}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                  viewMode === "gallery"
                    ? "bg-[#D4AF37] text-[#03070D]"
                    : "text-[#B8BDC7] hover:text-[#FFF5DF]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>3D Gallery</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("pricelist")}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                  viewMode === "pricelist"
                    ? "bg-[#D4AF37] text-[#03070D]"
                    : "text-[#B8BDC7] hover:text-[#FFF5DF]"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Quick Price List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter menu by category"
          className="mt-8 flex flex-wrap items-center gap-2.5"
        >
          {MENU_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] transition ${
                  active
                    ? "border-[#FFD166] bg-[#D4AF37] text-[#03070D]"
                    : "border-[#D4AF37]/25 bg-[#061426]/60 text-[#B8BDC7] hover:border-[#D4AF37] hover:text-[#FFF5DF]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="mt-10">
          {viewMode === "pricelist" ? (
            <CompactPriceList activeFilter={activeCategory} />
          ) : (
            <>
              {/* Mobile Swipe Controls Header */}
              <div className="mb-4 flex items-center justify-between md:hidden">
                <span className="text-xs uppercase tracking-widest text-[#B8BDC7]">
                  Swipe dishes ({filteredItems.length})
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label="Previous dish"
                    onClick={() => scrollSwipe("prev")}
                    className="border border-[#D4AF37]/30 p-2 text-[#FFD166]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next dish"
                    onClick={() => scrollSwipe("next")}
                    className="border border-[#D4AF37]/30 p-2 text-[#FFD166]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Mobile: 1 per row horizontal swipe | Tablet: 2 cols | Desktop: 3 cols */}
              <div
                ref={swipeRef}
                className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-2 md:overflow-visible md:pb-0 lg:grid-cols-3 lg:gap-7"
              >
                {filteredItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="w-[84vw] shrink-0 snap-center sm:w-[75vw] md:w-auto"
                  >
                    <ProductCard item={item} index={idx} />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
