import { formatINR, calculateCartSubtotal, type CartItem } from "@/utils/pricing";
import { buildWhatsAppOrderMessage, buildWhatsAppUrl, type WhatsAppCheckoutDetails } from "@/utils/whatsapp";

export function formatSpokenOrderSummary(items: CartItem[]): string {
  if (items.length === 0) {
    return "Aapka cart abhi khali hai. Pehle koi dish add karein.";
  }

  const lines = items.map((item) => {
    const portion =
      item.portionKey === "half" || item.portionKey === "full"
        ? ` ${item.portionLabel}`
        : "";
    return `${item.quantity} ${item.name}${portion} (${formatINR(item.unitPrice * item.quantity)})`;
  });

  const total = calculateCartSubtotal(items);
  return `Aapke order mein ${lines.join(", ")} hai. Total ${formatINR(total)} hua. Kya main WhatsApp par order message ready kar doon?`;
}

export function createPrefilledWhatsAppLink(
  items: CartItem[],
  customer: WhatsAppCheckoutDetails
): { message: string; url: string } {
  const message = buildWhatsAppOrderMessage(items, customer);
  return {
    message,
    url: buildWhatsAppUrl(message),
  };
}
