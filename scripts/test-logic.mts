import assert from "node:assert/strict";
import module from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Resolve TypeScript `@/` path alias for Node native test runner
module.registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const target = path.resolve(process.cwd(), "src", specifier.slice(2));
      const withExt = target.endsWith(".ts") ? target : `${target}.ts`;
      return nextResolve(pathToFileURL(withExt).href, context);
    }
    return nextResolve(specifier, context);
  },
});

const { MENU_ITEMS } = await import("../src/data/menu.ts");
const {
  calculateCartSubtotal,
  calculateCartCount,
  calculateLineTotal,
  formatINR,
} = await import("../src/utils/pricing.ts");
const { getStoreStatus } = await import("../src/utils/openingHours.ts");
const {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
} = await import("../src/utils/whatsapp.ts");

// 1. Verify exact 12 menu items and exact prices
assert.equal(MENU_ITEMS.length, 12);

const expectedPrices: Record<string, number[]> = {
  "veg-chowmin": [25, 50],
  "egg-chowmin": [30, 60],
  "chicken-chowmin": [50, 100],
  "special-veg-chowmin": [50],
  "special-non-veg-chowmin": [70],
  "veg-roll": [20],
  "egg-roll": [25],
  "lachha-egg-roll": [30],
  "chicken-egg-roll": [50],
  "lachha-egg-roll-60": [60],
  "chicken-chilli": [50, 90],
  "manchurian": [40, 80],
};

for (const item of MENU_ITEMS) {
  const actual = item.portionOptions.map((p) => p.price);
  assert.deepEqual(actual, expectedPrices[item.id], `Price mismatch for ${item.id}`);
}

// 2. Verify example cart calculation:
// Veg Chowmin Full x 1 = ₹50, Chicken Egg Roll x 2 = ₹100, Chicken Chilli Half x 1 = ₹50 => ₹200
const sampleCart = [
  {
    key: "veg-chowmin:full",
    itemId: "veg-chowmin",
    name: "Veg Chowmin",
    portionKey: "full" as const,
    portionLabel: "Full",
    unitPrice: 50,
    quantity: 1,
    imagePath: "/images/veg-chowmin.jpg",
  },
  {
    key: "chicken-egg-roll:single",
    itemId: "chicken-egg-roll",
    name: "Chicken Egg Roll",
    portionKey: "single" as const,
    portionLabel: "Regular",
    unitPrice: 50,
    quantity: 2,
    imagePath: "/images/chicken-egg-roll.jpg",
  },
  {
    key: "chicken-chilli:half",
    itemId: "chicken-chilli",
    name: "Chicken Chilli",
    portionKey: "half" as const,
    portionLabel: "Half",
    unitPrice: 50,
    quantity: 1,
    imagePath: "/images/chicken-chilli.jpg",
  },
];

assert.equal(calculateLineTotal(50, 2), 100);
assert.equal(calculateCartSubtotal(sampleCart), 200);
assert.equal(calculateCartCount(sampleCart), 4);
assert.equal(formatINR(200), "₹200");

// 3. Verify WhatsApp message generation and URL encoding
const msg = buildWhatsAppOrderMessage(sampleCart, {
  fullName: "Ranjeet",
  mobileNumber: "9876543210",
  orderType: "pickup",
  specialInstructions: "Extra spicy",
});
assert.ok(msg.includes("SONU CHOWMIN DUKAN"));
assert.ok(msg.includes("1. Veg Chowmin (Full)"));
assert.ok(msg.includes("2. Chicken Egg Roll"));
assert.ok(msg.includes("3. Chicken Chilli (Half)"));
assert.ok(msg.includes("TOTAL: ₹200"));
assert.ok(msg.includes("Extra spicy"));

const waUrl = buildWhatsAppUrl(msg);
assert.ok(waUrl.startsWith("https://wa.me/919060271631?text="));

// 4. Verify Asia/Kolkata opening hours (4:00 PM - 10:00 PM IST)
const openInstant = new Date("2026-12-18T11:00:00Z"); // 16:30 IST
const openStatus = getStoreStatus(openInstant);
assert.equal(openStatus.isOpen, true);
assert.equal(openStatus.label, "Open Now • Until 10 PM");

const closedInstant = new Date("2026-12-18T06:00:00Z"); // 11:30 IST
const closedStatus = getStoreStatus(closedInstant);
assert.equal(closedStatus.isOpen, false);
assert.equal(closedStatus.label, "Closed • Opens at 4 PM");

console.log("All 12 menu items, pricing, cart, WhatsApp, and IST opening-hours tests passed!");
