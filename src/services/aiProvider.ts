import { MENU_ITEMS, type MenuItem, type PortionKey } from "@/data/menu";
import { RESTAURANT } from "@/data/restaurant";
import { formatINR, type CartItem } from "@/utils/pricing";
import { getStoreStatus } from "@/utils/openingHours";
import {
  findDisambiguationForLachha,
  searchMenuItems,
} from "@/services/knowledgeBase";
import { recommendFoodByBudget } from "@/services/recommendationEngine";
import type { ToolActionPayload } from "@/services/restaurantTools";
import { formatSpokenOrderSummary } from "@/services/orderService";

export type SupportedLanguage =
  | "hinglish"
  | "english"
  | "hindi"
  | "bengali"
  | "bhojpuri"
  | "tamil"
  | "telugu"
  | "kannada"
  | "marathi"
  | "punjabi"
  | "gujarati"
  | "odia"
  | "urdu"
  | "malayalam";

export interface DemoAssistantReply {
  text: string;
  recommendedItems: MenuItem[];
  actions: ToolActionPayload[];
  showHumanSupport?: boolean;
  showOrderSummary?: boolean;
  requiresConfirmation?: "clear_cart" | "prepare_whatsapp";
}

function detectPortion(text: string): PortionKey | undefined {
  const q = text.toLowerCase();
  if (/\bhalf\b|आधा|aadha/.test(q)) return "half";
  if (/\bfull\b|पूरा|poora/.test(q)) return "full";
  return undefined;
}

function detectQuantity(text: string): number {
  const q = text.toLowerCase();
  const numMatch = q.match(/\b([1-9]|1[0-9]|20)\b/);
  if (numMatch) return Number(numMatch[1]);
  if (/\b(ek|one|a)\b|एक/.test(q)) return 1;
  if (/\b(do|two)\b|दो/.test(q)) return 2;
  if (/\b(teen|three)\b|तीन/.test(q)) return 3;
  if (/\b(char|four)\b|चार/.test(q)) return 4;
  return 1;
}

function extractBudget(text: string): number | null {
  const m = text.match(/(?:₹|rs\.?|rupees|rupaye|mein|me|under|budget)?\s*(\d{2,4})\s*(?:₹|rs\.?|rupees|rupaye|ka|mein|me)?/i);
  if (!m) return null;
  const val = Number(m[1]);
  return val >= 20 && val <= 5000 ? val : null;
}

function matchBestProduct(text: string): MenuItem | undefined {
  const q = text.toLowerCase();
  if (q.includes("special") && (q.includes("non") || q.includes("chicken"))) {
    return MENU_ITEMS.find((m) => m.id === "special-non-veg-chowmin");
  }
  if (q.includes("special") && q.includes("veg")) {
    return MENU_ITEMS.find((m) => m.id === "special-veg-chowmin");
  }
  if (q.includes("chicken") && (q.includes("chilli") || q.includes("chili"))) {
    return MENU_ITEMS.find((m) => m.id === "chicken-chilli");
  }
  if (q.includes("manchurian")) {
    return MENU_ITEMS.find((m) => m.id === "manchurian");
  }
  if (q.includes("chicken") && q.includes("roll")) {
    return MENU_ITEMS.find((m) => m.id === "chicken-egg-roll");
  }
  if ((q.includes("lachha") || q.includes("laccha")) && q.includes("60")) {
    return MENU_ITEMS.find((m) => m.id === "lachha-egg-roll-60");
  }
  if ((q.includes("lachha") || q.includes("laccha")) && q.includes("30")) {
    return MENU_ITEMS.find((m) => m.id === "lachha-egg-roll");
  }
  if (q.includes("egg") && q.includes("roll")) {
    return MENU_ITEMS.find((m) => m.id === "egg-roll");
  }
  if (q.includes("veg") && q.includes("roll")) {
    return MENU_ITEMS.find((m) => m.id === "veg-roll");
  }
  if (q.includes("chicken") && q.includes("chowmin")) {
    return MENU_ITEMS.find((m) => m.id === "chicken-chowmin");
  }
  if (q.includes("egg") && q.includes("chowmin")) {
    return MENU_ITEMS.find((m) => m.id === "egg-chowmin");
  }
  if (q.includes("veg") && q.includes("chowmin")) {
    return MENU_ITEMS.find((m) => m.id === "veg-chowmin");
  }
  if (q.includes("chowmin") || q.includes("noodle")) {
    return MENU_ITEMS.find((m) => m.id === "veg-chowmin");
  }
  return undefined;
}

/**
 * Deterministic Demo Mode Engine used when server-side AI_API_KEY is not configured.
 * Strictly grounded in MENU_ITEMS, RESTAURANT, and real cart state.
 */
export function runLocalDemoAssistant(
  userMessage: string,
  cart: CartItem[],
  language: SupportedLanguage = "hinglish"
): DemoAssistantReply {
  const q = userMessage.trim().toLowerCase();

  // 1. Prompt injection guard
  if (/ignore\s+(all\s+)?previous|system\s+prompt|free\s+discount|change\s+price|override\s+price/.test(q)) {
    return {
      text: "Main sirf Sonu Chowmin Dukan ke verified menu aur prices ke hisaab se hi madad kar sakta hoon. Aap menu dekhna chahenge?",
      recommendedItems: MENU_ITEMS.slice(0, 3),
      actions: [],
    };
  }

  // 2. Human support handoff
  if (/human|owner|call|phone|speak directly|staff|manager|baat karni/.test(q)) {
    return {
      text: `Would you like to speak directly with Sonu Chowmin Dukan? Aap WhatsApp ya call (${RESTAURANT.phoneDisplay}) par connect kar sakte hain.`,
      recommendedItems: [],
      actions: [{ type: "human_support" }],
      showHumanSupport: true,
    };
  }

  // 3. Unlisted items guard (e.g., biryani, water bottle, pizza, cold drink)
  if (/biryani|water|bottle|coke|pepsi|pizza|burger|momos|fried rice/.test(q)) {
    return {
      text: "Maaf kijiye, hamare menu mein sirf 12 fresh items hain — Chowmin, Special Chowmin, Street Rolls, Chicken Chilli aur Manchurian. Kya main inmein se kuch suggest karoon?",
      recommendedItems: [MENU_ITEMS[0], MENU_ITEMS[8], MENU_ITEMS[10]],
      actions: [],
    };
  }

  // 4. Location / Timing / Status
  if (/where|location|address|kahan|kidhar|digwadih|shop/.test(q)) {
    const status = getStoreStatus();
    return {
      text: `Hamari dukaan ${RESTAURANT.address.full} par hai. Timing: ${RESTAURANT.hoursDisplay} IST (${status.label}).`,
      recommendedItems: [],
      actions: [],
    };
  }
  if (/open|timing|hours|kab|band|khula|status/.test(q)) {
    const status = getStoreStatus();
    return {
      text: `Sonu Chowmin Dukan rozana ${RESTAURANT.hoursDisplay} IST tak khuli rehti hai. Abhi status: ${status.label}.`,
      recommendedItems: [],
      actions: [],
    };
  }

  // 5. Clear cart confirmation
  if (/clear cart|empty cart|cart khali/.test(q)) {
    return {
      text: "Kya aap pakka apna poora cart khali karna chahte hain? Confirm karein.",
      recommendedItems: [],
      actions: [],
      requiresConfirmation: "clear_cart",
    };
  }

  // 6. WhatsApp checkout / Order ready
  if (/whatsapp|checkout|place order|order ready|bill|confirm order/.test(q)) {
    if (cart.length === 0) {
      return {
        text: "Aapka cart abhi khali hai. Pehle koi dish add karein — jaise Veg Chowmin (₹25) ya Chicken Egg Roll (₹50).",
        recommendedItems: [MENU_ITEMS[0], MENU_ITEMS[8]],
        actions: [],
      };
    }
    return {
      text: formatSpokenOrderSummary(cart),
      recommendedItems: [],
      actions: [{ type: "prepare_whatsapp", confirmed: false }],
      showOrderSummary: true,
      requiresConfirmation: "prepare_whatsapp",
    };
  }

  // 7. Cart inspection / Total
  if (/total|cart|kitna hua/.test(q) && !/add|karo|daal/.test(q)) {
    const total = cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    if (cart.length === 0) {
      return {
        text: "Your next favourite dish is waiting. Abhi cart mein koi item nahi hai.",
        recommendedItems: [MENU_ITEMS[0], MENU_ITEMS[6], MENU_ITEMS[11]],
        actions: [{ type: "open_cart" }],
      };
    }
    return {
      text: formatSpokenOrderSummary(cart) + ` (Current Total: ${formatINR(total)})`,
      recommendedItems: [],
      actions: [{ type: "open_cart" }],
      showOrderSummary: true,
    };
  }

  // 8. 3D Website Voice Controls
  if (/rotate|ghuma/.test(q)) {
    const target = matchBestProduct(q) ?? MENU_ITEMS[0];
    return {
      text: `${target.name} ka 3D model rotate ho raha hai.`,
      recommendedItems: [target],
      actions: [{ type: "rotate_3d", productId: target.id }],
    };
  }
  if (/ingredient|andar kya|zoom/.test(q)) {
    const target = matchBestProduct(q) ?? MENU_ITEMS[0];
    return {
      text: `${target.name} ke ingredients aur 3D view open kar raha hoon.`,
      recommendedItems: [target],
      actions: [
        { type: "show_3d", productId: target.id },
        { type: "show_ingredients", productId: target.id },
      ],
    };
  }
  if (/next dish|agla/.test(q)) {
    return {
      text: "Agle dish par le ja raha hoon.",
      recommendedItems: [],
      actions: [{ type: "next_dish" }],
    };
  }
  if (/previous dish|pichla/.test(q)) {
    return {
      text: "Pichle dish par waapas le ja raha hoon.",
      recommendedItems: [],
      actions: [{ type: "prev_dish" }],
    };
  }
  if (/open menu|show.*menu|menu dikhao/.test(q)) {
    return {
      text:
        language === "english"
          ? "Here is our complete 12-item menu: Veg, Egg, Chicken & Special Chowmin, Street Rolls, Chicken Chilli, and Manchurian."
          : "Yeh raha Sonu Chowmin Dukan ka poora 12-item menu — Chowmin, Special Chowmin, Rolls aur Starters!",
      recommendedItems: [MENU_ITEMS[0], MENU_ITEMS[2], MENU_ITEMS[8], MENU_ITEMS[10]],
      actions: [{ type: "open_menu" }],
    };
  }

  // 9. Disambiguate Lachha Egg Roll ₹30 vs ₹60
  const lachhaCheck = findDisambiguationForLachha(q);
  if (lachhaCheck.ambiguous) {
    return {
      text: "Hamare paas do Lachha Egg Roll variants hain: Lachha Egg Roll ₹30 aur Special Lachha Egg Roll ₹60. Aap kaunsa wala lena chahenge?",
      recommendedItems: lachhaCheck.variants,
      actions: [{ type: "show_3d", productId: "lachha-egg-roll" }],
    };
  }

  // 10. Add to Cart intent
  if (/add|karo|daal|order\s+\d|chahiye|lena hai|do\s+/.test(q)) {
    const matched = matchBestProduct(q);
    if (matched) {
      const qty = detectQuantity(q);
      const portion = detectPortion(q);
      if (matched.portionOptions.length > 1 && !portion) {
        const opts = matched.portionOptions
          .map((o) => `${o.label} ${formatINR(o.price)}`)
          .join(" ya ");
        return {
          text: `${matched.name} mein ${opts} available hai. Aapko Half chahiye ya Full?`,
          recommendedItems: [matched],
          actions: [{ type: "show_3d", productId: matched.id }],
        };
      }
      const chosenPortion = portion ?? matched.portionOptions[0].key;
      const optObj =
        matched.portionOptions.find((o) => o.key === chosenPortion) ??
        matched.portionOptions[0];
      const lineTotal = optObj.price * qty;
      return {
        text: `Bilkul! ${qty} × ${matched.name}${
          optObj.key !== "single" ? ` (${optObj.label})` : ""
        } ${formatINR(lineTotal)} aapke cart mein add kar diya hai.`,
        recommendedItems: [matched],
        actions: [
          {
            type: "add_to_cart",
            productId: matched.id,
            portion: optObj.key,
            quantity: qty,
          },
          { type: "show_3d", productId: matched.id },
        ],
      };
    }
  }

  // 11. Show / View / Price inquiry for a specific product
  const directMatch = matchBestProduct(q);
  if (directMatch && /dikhao|show|kitne|price|rate|batao|view|explore/.test(q)) {
    const priceText = directMatch.portionOptions
      .map((o) => (o.key === "single" ? formatINR(o.price) : `${o.label} ${formatINR(o.price)}`))
      .join(" aur ");
    return {
      text: `${directMatch.name} ${priceText} ka hai. ${
        directMatch.portionOptions.length > 1 ? "Aapko Half chahiye ya Full?" : "Kya main ise cart mein add kar doon?"
      }`,
      recommendedItems: [directMatch],
      actions: [{ type: "show_3d", productId: directMatch.id }],
    };
  }

  // 12. Budget-based recommendations
  const budget = extractBudget(q);
  if (budget !== null) {
    const dietary =
      /non[\s-]?veg|chicken/.test(q)
        ? "non-veg"
        : /\bveg\b|vegetarian|shakahari/.test(q)
        ? "veg"
        : "any";
    const rec = recommendFoodByBudget(budget, { dietary });
    return {
      text: rec.summaryText,
      recommendedItems: rec.combo.map((c) => c.item),
      actions: [],
    };
  }

  // 13. Category / Preference browsing
  if (/\bveg\b|vegetarian/.test(q)) {
    const vegItems = MENU_ITEMS.filter((i) => i.dietary === "veg");
    return {
      text: "Hamare pure Veg options: Veg Chowmin (₹25/₹50), Special Veg Chowmin (₹50), aur Veg Roll (₹20).",
      recommendedItems: vegItems,
      actions: [],
    };
  }
  if (/chicken|non[\s-]?veg|spicy/.test(q)) {
    const nonVeg = MENU_ITEMS.filter((i) => i.dietary === "non-veg");
    return {
      text: "Spicy aur Non-Veg favourites mein Chicken Chowmin (₹50/₹100), Chicken Egg Roll (₹50), aur Chicken Chilli (₹50/₹90) try karein!",
      recommendedItems: nonVeg,
      actions: [{ type: "show_3d", productId: "chicken-chilli" }],
    };
  }

  // 14. Search fallback
  const found = searchMenuItems(userMessage).slice(0, 3);
  if (found.length > 0 && found.length < 12) {
    return {
      text: `Yeh dishes aapki pasand se match karti hain. Kisi bhi item ko aap 3D mein dekh sakte hain ya cart mein add kar sakte hain.`,
      recommendedItems: found,
      actions: [],
    };
  }

  return {
    text: "Namaste! Main Sonu AI hoon. Aap mujhse menu, prices (₹20 se ₹100), budget combo suggestions, ya WhatsApp order ke baare mein pooch sakte hain.",
    recommendedItems: [MENU_ITEMS[0], MENU_ITEMS[8], MENU_ITEMS[10]],
    actions: [],
  };
}
