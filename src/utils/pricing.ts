import type { MenuItem, PortionKey, PortionOption } from "@/data/menu";

export interface CartItem {
  key: string; // `${itemId}:${portionKey}`
  itemId: string;
  name: string;
  portionKey: PortionKey;
  portionLabel: string;
  unitPrice: number;
  quantity: number;
  imagePath: string;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function getPortionOption(
  item: MenuItem,
  portionKey?: PortionKey
): PortionOption {
  if (portionKey) {
    const found = item.portionOptions.find((p) => p.key === portionKey);
    if (found) return found;
  }
  return item.portionOptions[0];
}

export function getPriceRangeLabel(item: MenuItem): string {
  if (item.portionOptions.length === 1) {
    return formatINR(item.portionOptions[0].price);
  }
  const prices = item.portionOptions.map((p) => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return `${formatINR(min)} – ${formatINR(max)}`;
}

export function calculateLineTotal(unitPrice: number, quantity: number): number {
  return Math.max(0, unitPrice) * Math.max(0, Math.floor(quantity));
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce(
    (sum, item) => sum + calculateLineTotal(item.unitPrice, item.quantity),
    0
  );
}

export function calculateCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
}
