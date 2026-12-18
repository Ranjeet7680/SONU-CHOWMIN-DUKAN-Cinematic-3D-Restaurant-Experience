import { RESTAURANT } from "@/data/restaurant";
import {
  calculateCartSubtotal,
  calculateLineTotal,
  formatINR,
  type CartItem,
} from "@/utils/pricing";

export type OrderType = "pickup" | "delivery";

export interface WhatsAppCheckoutDetails {
  fullName: string;
  mobileNumber: string;
  orderType: OrderType;
  deliveryAddress?: string;
  preferredPickupTime?: string;
  specialInstructions?: string;
}

export function buildWhatsAppOrderMessage(
  items: CartItem[],
  customer: WhatsAppCheckoutDetails
): string {
  const orderTypeLabel =
    customer.orderType === "pickup"
      ? "Shop Pickup"
      : "Delivery Request (Requires Restaurant Confirmation)";

  const lines: string[] = [
    `🍜 ${RESTAURANT.name}`,
    "",
    "Hello, I would like to place an order.",
    "",
    "CUSTOMER DETAILS",
    "",
    `Name: ${customer.fullName.trim()}`,
    `Phone: ${customer.mobileNumber.trim()}`,
    `Order Type: ${orderTypeLabel}`,
  ];

  if (customer.orderType === "pickup" && customer.preferredPickupTime?.trim()) {
    lines.push(`Preferred Pickup Time: ${customer.preferredPickupTime.trim()}`);
  }

  if (customer.orderType === "delivery" && customer.deliveryAddress?.trim()) {
    lines.push(`Delivery Address: ${customer.deliveryAddress.trim()}`);
  }

  lines.push("", "ORDER DETAILS", "");

  items.forEach((item, index) => {
    const showPortion =
      item.portionKey === "half" || item.portionKey === "full";
    const title = showPortion
      ? `${item.name} (${item.portionLabel})`
      : item.name;
    const lineAmount = calculateLineTotal(item.unitPrice, item.quantity);

    lines.push(
      `${index + 1}. ${title}`,
      `   Quantity: ${item.quantity}`,
      `   Amount: ${formatINR(lineAmount)}`,
      ""
    );
  });

  const total = calculateCartSubtotal(items);
  lines.push(`TOTAL: ${formatINR(total)}`);

  const instructions = customer.specialInstructions?.trim();
  if (instructions) {
    lines.push("", "Special Instructions:", instructions);
  }

  lines.push("", "Please confirm my order and preparation time.");

  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string): string {
  const phone = RESTAURANT.whatsappNumber;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function openWhatsAppOrder(message: string): void {
  if (typeof window === "undefined") return;
  const url = buildWhatsAppUrl(message);
  window.open(url, "_blank", "noopener,noreferrer");
}
