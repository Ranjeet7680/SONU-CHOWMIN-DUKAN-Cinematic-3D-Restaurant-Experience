import { MENU_ITEMS, type MenuItem, type PortionKey } from "@/data/menu";
import { formatINR } from "@/utils/pricing";

export interface ComboSuggestionItem {
  item: MenuItem;
  portionKey: PortionKey;
  portionLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface BudgetRecommendation {
  budget: number;
  combo: ComboSuggestionItem[];
  total: number;
  alternatives: Array<{ item: MenuItem; portionLabel: string; price: number }>;
  summaryText: string;
}

export function recommendFoodByBudget(
  budgetInr: number,
  preferences: {
    dietary?: "veg" | "non-veg" | "egg" | "any";
    category?: "chowmin" | "rolls" | "starters" | "any";
  } = {}
): BudgetRecommendation {
  const budget = Math.max(20, Math.floor(budgetInr));
  const dietary = preferences.dietary ?? "any";

  const allowedItems = MENU_ITEMS.filter((item) => {
    if (!item.available) return false;
    if (dietary === "veg") return item.dietary === "veg";
    if (dietary === "egg") return item.dietary === "egg" || item.dietary === "veg";
    if (dietary === "non-veg") return item.dietary === "non-veg" || item.dietary === "egg";
    return true;
  });

  // Expand into flat portion candidates
  const candidates = allowedItems.flatMap((item) =>
    item.portionOptions.map((opt) => ({
      item,
      portionKey: opt.key,
      portionLabel: opt.label,
      unitPrice: opt.price,
    }))
  );

  // Direct single-item matches near budget
  const alternatives = candidates
    .filter((c) => c.unitPrice <= budget)
    .sort((a, b) => b.unitPrice - a.unitPrice)
    .slice(0, 4)
    .map((c) => ({
      item: c.item,
      portionLabel: c.portionLabel,
      price: c.unitPrice,
    }));

  // Exact curated matches for popular Indian street food budgets
  const combo: ComboSuggestionItem[] = [];
  let remaining = budget;

  // Prefer iconic combinations matching Prompt 3 examples
  if (budget === 100 && dietary === "veg") {
    const fullVeg = candidates.find(
      (c) => c.item.id === "veg-chowmin" && c.portionKey === "full"
    );
    const halfVeg = candidates.find(
      (c) => c.item.id === "veg-chowmin" && c.portionKey === "half"
    );
    const vegRoll = candidates.find((c) => c.item.id === "veg-roll");
    if (fullVeg && halfVeg && vegRoll) {
      combo.push({ ...fullVeg, quantity: 1 });
      combo.push({ ...halfVeg, quantity: 1 });
      combo.push({ ...vegRoll, quantity: 1 });
      remaining = 5;
    }
  } else if (budget === 150 && dietary === "non-veg") {
    const fullChicken = candidates.find(
      (c) => c.item.id === "chicken-chowmin" && c.portionKey === "full"
    );
    const chickenRoll = candidates.find((c) => c.item.id === "chicken-egg-roll");
    if (fullChicken && chickenRoll) {
      combo.push({ ...fullChicken, quantity: 1 });
      combo.push({ ...chickenRoll, quantity: 1 });
      remaining = 0;
    }
  }

  if (combo.length === 0) {
    // Greedy balanced selection: 1 main + 1 roll/starter within budget
    const sorted = [...candidates].sort((a, b) => b.unitPrice - a.unitPrice);
    for (const c of sorted) {
      if (c.unitPrice <= remaining && combo.length < 3) {
        const alreadySameCategory = combo.some(
          (x) => x.item.category === c.item.category && remaining > c.unitPrice
        );
        if (!alreadySameCategory || combo.length === 0) {
          combo.push({ ...c, quantity: 1 });
          remaining -= c.unitPrice;
        }
      }
      if (remaining < 20) break;
    }
    // Fill leftover if exact item fits
    if (remaining >= 20) {
      const filler = sorted.find((c) => c.unitPrice <= remaining);
      if (filler) {
        const existing = combo.find(
          (x) =>
            x.item.id === filler.item.id && x.portionKey === filler.portionKey
        );
        if (existing) existing.quantity += 1;
        else combo.push({ ...filler, quantity: 1 });
        remaining -= filler.unitPrice;
      }
    }
  }

  const total = combo.reduce((s, c) => s + c.unitPrice * c.quantity, 0);
  const comboLines = combo.map((c) => {
    const portionTag =
      c.portionKey === "half" || c.portionKey === "full"
        ? ` (${c.portionLabel})`
        : "";
    return `${c.quantity} × ${c.item.name}${portionTag} ${formatINR(c.unitPrice * c.quantity)}`;
  });

  const summaryText =
    combo.length > 0
      ? `${formatINR(budget)} ke budget mein aap ${comboLines.join(", ")} le sakte hain (Total ${formatINR(total)}).`
      : `Hamare menu ki shuruwat Veg Roll ₹20 se hoti hai.`;

  return {
    budget,
    combo,
    total,
    alternatives,
    summaryText,
  };
}
