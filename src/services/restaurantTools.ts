import { z } from "zod";
import { MENU_ITEMS, getMenuItemById, type PortionKey } from "@/data/menu";
import { RESTAURANT } from "@/data/restaurant";
import { getStoreStatus } from "@/utils/openingHours";
import { formatINR, getPortionOption, type CartItem } from "@/utils/pricing";
import { searchMenuItems } from "@/services/knowledgeBase";
import { recommendFoodByBudget } from "@/services/recommendationEngine";

export const ToolSchemas = {
  getMenu: z.object({
    category: z.enum(["all", "chowmin", "special", "rolls", "starters"]).optional(),
  }),
  getProductDetails: z.object({
    productId: z.string().min(1),
  }),
  getProductPrice: z.object({
    productId: z.string().min(1),
    portion: z.enum(["half", "full", "single"]).optional(),
  }),
  searchFood: z.object({
    query: z.string().min(1).max(120),
  }),
  getAvailableProducts: z.object({}),
  recommendFood: z.object({
    budget: z.number().min(20).max(5000),
    preferences: z
      .object({
        dietary: z.enum(["veg", "non-veg", "egg", "any"]).optional(),
        category: z.enum(["chowmin", "rolls", "starters", "any"]).optional(),
      })
      .optional(),
  }),
  showProductIn3D: z.object({
    productId: z.string().min(1),
  }),
  rotateProduct: z.object({
    productId: z.string().min(1),
  }),
  addToCart: z.object({
    productId: z.string().min(1),
    quantity: z.number().int().min(1).max(25).default(1),
    portion: z.enum(["half", "full", "single"]).optional(),
  }),
  removeFromCart: z.object({
    cartItemId: z.string().min(1),
  }),
  updateQuantity: z.object({
    cartItemId: z.string().min(1),
    quantity: z.number().int().min(0).max(25),
  }),
  getCart: z.object({}),
  calculateTotal: z.object({}),
  clearCart: z.object({
    confirmed: z.boolean().default(false),
  }),
  getOpeningHours: z.object({}),
  getStoreStatus: z.object({}),
  getShopLocation: z.object({}),
  prepareWhatsAppOrder: z.object({
    confirmed: z.boolean().default(false),
  }),
  requestHumanSupport: z.object({}),
};

export type RestaurantToolName = keyof typeof ToolSchemas;

export interface ToolActionPayload {
  type:
    | "show_3d"
    | "rotate_3d"
    | "zoom_3d"
    | "show_ingredients"
    | "next_dish"
    | "prev_dish"
    | "open_menu"
    | "open_cart"
    | "add_to_cart"
    | "remove_from_cart"
    | "update_quantity"
    | "clear_cart"
    | "prepare_whatsapp"
    | "human_support";
  productId?: string;
  cartItemId?: string;
  portion?: PortionKey;
  quantity?: number;
  confirmed?: boolean;
}

export function executeReadTool(
  name: RestaurantToolName,
  rawArgs: unknown,
  currentCart: CartItem[] = []
) {
  const parsed = ToolSchemas[name].safeParse(rawArgs ?? {});
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues.map((i) => i.message).join("; "),
    };
  }

  switch (name) {
    case "getMenu": {
      const { category } = parsed.data as z.infer<typeof ToolSchemas.getMenu>;
      const items =
        !category || category === "all"
          ? MENU_ITEMS
          : MENU_ITEMS.filter((i) => i.category === category);
      return { ok: true as const, items };
    }
    case "getProductDetails": {
      const { productId } = parsed.data as z.infer<typeof ToolSchemas.getProductDetails>;
      const item = getMenuItemById(productId);
      return item
        ? { ok: true as const, item }
        : { ok: false as const, error: `Unknown product ID: ${productId}` };
    }
    case "getProductPrice": {
      const { productId, portion } = parsed.data as z.infer<typeof ToolSchemas.getProductPrice>;
      const item = getMenuItemById(productId);
      if (!item) return { ok: false as const, error: `Unknown product ID: ${productId}` };
      const opt = getPortionOption(item, portion);
      return {
        ok: true as const,
        productId: item.id,
        name: item.name,
        portion: opt.label,
        price: opt.price,
        formatted: formatINR(opt.price),
      };
    }
    case "searchFood": {
      const { query } = parsed.data as z.infer<typeof ToolSchemas.searchFood>;
      return { ok: true as const, items: searchMenuItems(query) };
    }
    case "getAvailableProducts": {
      return { ok: true as const, items: MENU_ITEMS.filter((i) => i.available) };
    }
    case "recommendFood": {
      const { budget, preferences } = parsed.data as z.infer<typeof ToolSchemas.recommendFood>;
      return { ok: true as const, recommendation: recommendFoodByBudget(budget, preferences) };
    }
    case "getOpeningHours": {
      return {
        ok: true as const,
        hours: RESTAURANT.hoursDisplay,
        timezone: RESTAURANT.schedule.timezone,
      };
    }
    case "getStoreStatus": {
      return { ok: true as const, status: getStoreStatus() };
    }
    case "getShopLocation": {
      return {
        ok: true as const,
        address: RESTAURANT.address.full,
        phone: RESTAURANT.phoneDisplay,
        mapsUrl: RESTAURANT.mapsDirectionsUrl,
      };
    }
    case "getCart":
    case "calculateTotal": {
      const total = currentCart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
      const count = currentCart.reduce((s, i) => s + i.quantity, 0);
      return { ok: true as const, items: currentCart, count, total, formatted: formatINR(total) };
    }
    default:
      return { ok: true as const, args: parsed.data };
  }
}
