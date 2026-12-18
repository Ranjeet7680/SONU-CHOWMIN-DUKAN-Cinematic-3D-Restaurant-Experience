"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { MenuItem, PortionKey } from "@/data/menu";
import { getPortionOption, type CartItem } from "@/utils/pricing";

export type ToastTone = "gold" | "whatsapp" | "warn" | "info";

export interface ToastPayload {
  id: number;
  message: string;
  subtext?: string;
  tone: ToastTone;
}

export interface FlyToCartEvent {
  id: number;
  imagePath: string;
  startX: number;
  startY: number;
}

interface CartState {
  items: CartItem[];
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  activeViewerItemId: string | null;
  toast: ToastPayload | null;
  flyEvent: FlyToCartEvent | null;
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
  pushToast: (message: string, subtext?: string, tone?: ToastTone) => void;
  clearToast: () => void;
  triggerFlyToCart: (imagePath: string, startX: number, startY: number) => void;
  clearFlyToCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isCartOpen: false,
      isCheckoutOpen: false,
      activeViewerItemId: null,
      toast: null,
      flyEvent: null,

      triggerFlyToCart: (imagePath, startX, startY) =>
        set({
          flyEvent: { id: Date.now(), imagePath, startX, startY },
        }),
      clearFlyToCart: () => set({ flyEvent: null }),

      pushToast: (message, subtext, tone = "gold") =>
        set({
          toast: {
            id: Date.now(),
            message,
            subtext,
            tone,
          },
        }),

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
          toast: {
            id: Date.now(),
            message: existing
              ? "More flavour, more happiness."
              : "Delicious choice! Added to your cart.",
            subtext: `${safeQty} × ${label}`,
            tone: "gold",
          },
        });
      },

      removeItem: (key) => {
        const target = get().items.find((i) => i.key === key);
        const remaining = get().items.filter((i) => i.key !== key);
        set({
          items: remaining,
          toast: {
            id: Date.now(),
            message:
              remaining.length === 0
                ? "Your next favourite dish is waiting."
                : "Item removed from your cart.",
            subtext: target?.name,
            tone: "info",
          },
        });
      },

      updateQuantity: (key, quantity) => {
        const safeQty = Math.floor(quantity);
        if (safeQty <= 0) {
          get().removeItem(key);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.key === key ? { ...i, quantity: safeQty } : i
          ),
        }));
      },

      incrementItem: (key) => {
        const target = get().items.find((i) => i.key === key);
        set((state) => ({
          items: state.items.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + 1 } : i
          ),
          toast: {
            id: Date.now(),
            message: "More flavour, more happiness.",
            subtext: target ? `${target.name} × ${target.quantity + 1}` : undefined,
            tone: "gold",
          },
        }));
      },

      decrementItem: (key) => {
        const target = get().items.find((i) => i.key === key);
        if (target && target.quantity <= 1) {
          get().removeItem(key);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity - 1 } : i
          ),
        }));
      },

      clearCart: () =>
        set({
          items: [],
          toast: {
            id: Date.now(),
            message: "Your next favourite dish is waiting.",
            tone: "info",
          },
        }),

      openCart: () => set({ isCartOpen: true, isCheckoutOpen: false }),
      closeCart: () => set({ isCartOpen: false }),
      openCheckout: () =>
        set((state) => ({
          isCheckoutOpen: true,
          isCartOpen: false,
          toast:
            state.items.length > 0
              ? {
                  id: Date.now(),
                  message: "Your order is ready to share.",
                  tone: "whatsapp",
                }
              : state.toast,
        })),
      closeCheckout: () => set({ isCheckoutOpen: false }),
      openViewer: (itemId) => set({ activeViewerItemId: itemId }),
      closeViewer: () => set({ activeViewerItemId: null }),
      clearToast: () => set({ toast: null }),
    }),
    {
      name: "sonu-chowmin-dukan-cart-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);
