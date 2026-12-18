import { MENU_ITEMS, getMenuItemById, type MenuItem } from "@/data/menu";
import { RESTAURANT } from "@/data/restaurant";
import { getStoreStatus } from "@/utils/openingHours";
import { formatINR } from "@/utils/pricing";

export const RESTAURANT_KNOWLEDGE = {
  restaurant: RESTAURANT,
  menu: MENU_ITEMS,
};

export function searchMenuItems(query: string): MenuItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return MENU_ITEMS;

  return MENU_ITEMS.filter((item) => {
    const haystack = [
      item.id,
      item.name,
      item.category,
      item.categoryLabel,
      item.description,
      item.dietary,
      ...item.configurableIngredients,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function findDisambiguationForLachha(query: string): {
  ambiguous: boolean;
  variants: MenuItem[];
} {
  const q = query.toLowerCase();
  const mentionsLachha = q.includes("lachha") || q.includes("laccha");
  const specifiesPrice = q.includes("30") || q.includes("60");
  if (mentionsLachha && !specifiesPrice) {
    const v30 = getMenuItemById("lachha-egg-roll");
    const v60 = getMenuItemById("lachha-egg-roll-60");
    return {
      ambiguous: true,
      variants: [v30, v60].filter((v): v is MenuItem => Boolean(v)),
    };
  }
  return { ambiguous: false, variants: [] };
}

export function buildVerifiedSystemPrompt(): string {
  const status = getStoreStatus();
  const menuSummary = MENU_ITEMS.map((item) => {
    const prices = item.portionOptions
      .map((p) => `${p.label}: ${formatINR(p.price)}`)
      .join(" | ");
    return `- [${item.id}] ${item.name} (${item.categoryLabel}, dietary=${item.dietary}): ${prices}`;
  }).join("\n");

  return [
    "You are Sonu AI ('Your Personal Food Companion') for SONU CHOWMIN DUKAN.",
    `Tagline: ${RESTAURANT.tagline}`,
    `Address: ${RESTAURANT.address.full}`,
    `Phone / WhatsApp: ${RESTAURANT.phoneDisplay}`,
    `Hours: ${RESTAURANT.hoursDisplay} (${RESTAURANT.schedule.timezone}). Current status: ${status.label}`,
    "VERIFIED MENU (ONLY 12 ITEMS, NEVER INVENT ITEMS, DISCOUNTS, OR PRICES):",
    menuSummary,
    "CRITICAL RULES:",
    "1. Never invent unlisted foods (no biryani, water bottles, cold drinks) or discounts.",
    "2. Keep 'lachha-egg-roll' (₹30) and 'lachha-egg-roll-60' (₹60) separate; ask which price variant the customer wants if they just say 'Lachha Egg Roll'.",
    "3. Never guarantee allergen safety for items marked dietary='unconfirmed' or ingredientsConfirmed=false.",
    "4. Never claim an order is confirmed or paid; customers must press Send in WhatsApp.",
    "5. Reply concisely, warmly, and naturally in the customer's language (default Hinglish).",
  ].join("\n");
}
