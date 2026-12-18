"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { MenuItem, PortionKey } from "@/data/menu";
import { getPortionOption, type CartItem } from "@/utils/pricing";

interface CartState {
  items: CartItem[];
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  activeViewerItemId: string | null;
  lastAddedToast: string | null;
  addItem: (item: MenuItem, portionKey?: PortionKey, quantity?: number) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  incrementItem: (key: string) => void;
  decrementItem: (key: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  openViewer: (itemId: string) => void;
  closeViewer: () => void;
  clearToast: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isCartOpen: false,
      isCheckoutOpen: false,
      activeViewerItemId: null,
      lastAddedToast: null,

      addItem: (item, portionKey, quantity = 1) => {
        if (!item.available) return;
        const portion = getPortionOption(item, portionKey);
        const key = `${item.id}:${portion.key}`;
        const safeQty = Math.max(1, Math.floor(quantity));
        const existing = get().items.find((i) => i.key === key);

        const nextItems = existing
          ? get().items.map((i) =>
              i.key === key ? { ...i, quantity: i.quantity + safeQty } : i
            )
          : [
              ...get().items,
              {
                key,
                itemId: item.id,
                name: item.name,
                portionKey: portion.key,
                portionLabel: portion.label,
                unitPrice: portion.price,
                quantity: safeQty,
                imagePath: item.imagePath,
              },
            ];

        const label =
          portion.key === "half" || portion.key === "full"
            ? `${item.name} (${portion.label})`
            : item.name;

        set({
          items: nextItems,
          lastAddedToast: `Added ${safeQty} × ${label}`,
        });
      },

      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((i) => i.key !== key),
        })),

      updateQuantity: (key, quantity) => {
        const safeQty = Math.floor(quantity);
        if (safeQty <= 0) {
          set((state) => ({
            items: state.items.filter((i) => i.key !== key),
          }));
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.key === key ? { ...i, quantity: safeQty } : i
          ),
        }));
      },

      incrementItem: (key) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + 1 } : i
          ),
        })),

      decrementItem: (key) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.key === key ? { ...i, quantity: i.quantity - 1 } : i
            )
            .filter((i) => i.quantity > 0),
        })),

      clearCart: () => set({ items: [] }),
      openCart: () => set({ isCartOpen: true, isCheckoutOpen: false }),
      closeCart: () => set({ isCartOpen: false }),
      openCheckout: () => set({ isCheckoutOpen: true, isCartOpen: false }),
      closeCheckout: () => set({ isCheckoutOpen: false }),
      openViewer: (itemId) => set({ activeViewerItemId: itemId }),
      closeViewer: () => set({ activeViewerItemId: null }),
      clearToast: () => set({ lastAddedToast: null }),
    }),
    {
      name: "sonu-chowmin-dukan-cart-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);
