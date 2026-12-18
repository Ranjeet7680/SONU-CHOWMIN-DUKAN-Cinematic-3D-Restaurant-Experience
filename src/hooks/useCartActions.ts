"use client";

import { useCallback } from "react";
import { getMenuItemById } from "@/data/menu";
import { useCartStore } from "@/store/cartStore";
import { useAIStore } from "@/store/aiStore";
import type { ToolActionPayload } from "@/services/restaurantTools";

export function useCartActions() {
  const addItem = useCartStore((s) => s.addItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const clearCart = useCartStore((s) => s.clearCart);
  const openCart = useCartStore((s) => s.openCart);
  const openCheckout = useCartStore((s) => s.openCheckout);
  const openViewer = useCartStore((s) => s.openViewer);
  const dispatch3DCommand = useAIStore((s) => s.dispatch3DCommand);

  const executeActions = useCallback(
    (actions: ToolActionPayload[]) => {
      for (const action of actions) {
        switch (action.type) {
          case "add_to_cart": {
            if (!action.productId) break;
            const item = getMenuItemById(action.productId);
            if (item) {
              addItem(item, action.portion, action.quantity ?? 1);
            }
            break;
          }
          case "remove_from_cart":
            if (action.cartItemId) removeItem(action.cartItemId);
            break;
          case "update_quantity":
            if (action.cartItemId && typeof action.quantity === "number") {
              updateQuantity(action.cartItemId, action.quantity);
            }
            break;
          case "clear_cart":
            if (action.confirmed) clearCart();
            break;
          case "open_cart":
            openCart();
            break;
          case "prepare_whatsapp":
            if (action.confirmed) openCheckout();
            break;
          case "show_3d":
          case "rotate_3d":
          case "zoom_3d":
          case "show_ingredients":
          case "next_dish":
          case "prev_dish":
            dispatch3DCommand(action);
            if (action.type === "show_ingredients" && action.productId) {
              openViewer(action.productId);
            }
            break;
          case "open_menu":
            document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
            break;
          default:
            break;
        }
      }
    },
    [
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      openCart,
      openCheckout,
      openViewer,
      dispatch3DCommand,
    ]
  );

  return { executeActions };
}
