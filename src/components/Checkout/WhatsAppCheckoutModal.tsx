"use client";

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, MessageCircle, AlertCircle, ExternalLink } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import {
  calculateCartSubtotal,
  calculateLineTotal,
  formatINR,
} from "@/utils/pricing";
import {
  buildWhatsAppOrderMessage,
  openWhatsAppOrder,
} from "@/utils/whatsapp";

const checkoutSchema = z
  .object({
    fullName: z.string().trim().min(2, "Please enter your full name"),
    mobileNumber: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
    orderType: z.enum(["pickup", "delivery"]),
    deliveryAddress: z.string().trim().optional(),
    preferredPickupTime: z.string().trim().optional(),
    specialInstructions: z.string().trim().max(300).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.orderType === "delivery" && (!val.deliveryAddress || val.deliveryAddress.length < 8)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["deliveryAddress"],
        message: "Please provide a complete delivery address in Digwadih / nearby area",
      });
    }
  });

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function WhatsAppCheckoutModal() {
  const isOpen = useCartStore((s) => s.isCheckoutOpen);
  const closeCheckout = useCartStore((s) => s.closeCheckout);
  const pushToast = useCartStore((s) => s.pushToast);
  const items = useCartStore((s) => s.items);

  const {
    register,
    watch,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      mobileNumber: "",
      orderType: "pickup",
      deliveryAddress: "",
      preferredPickupTime: "",
      specialInstructions: "",
    },
  });

  const values = watch();
  const subtotal = calculateCartSubtotal(items);

  const messagePreview = useMemo(() => {
    if (items.length === 0) return "";
    return buildWhatsAppOrderMessage(items, {
      fullName: values.fullName || "[Your Name]",
      mobileNumber: values.mobileNumber || "[Your Mobile Number]",
      orderType: values.orderType || "pickup",
      deliveryAddress: values.deliveryAddress,
      preferredPickupTime: values.preferredPickupTime,
      specialInstructions: values.specialInstructions,
    });
  }, [items, values]);

  useEffect(() => {
    if (!isOpen) {
      // Do not retain personal contact info unnecessarily
      reset();
    }
  }, [isOpen, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCheckout();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeCheckout]);

  if (!isOpen) return null;

  const onSubmit = (data: CheckoutFormValues) => {
    if (items.length === 0) return;
    const msg = buildWhatsAppOrderMessage(items, data);
    openWhatsAppOrder(msg);
    pushToast(
      "Review your order and press Send on WhatsApp.",
      "No payment or auto-confirmation is done here.",
      "whatsapp"
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="whatsapp-checkout-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
    >
      <div className="relative my-auto max-h-[92dvh] w-full max-w-4xl overflow-y-auto border border-[#D4AF37]/35 bg-[#061426] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D4AF37]/20 px-6 py-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#D4AF37]">
              WHATSAPP DIRECT ORDERING
            </p>
            <h2
              id="whatsapp-checkout-title"
              className="mt-1 font-display text-2xl font-bold text-[#FFF5DF] sm:text-3xl"
            >
              Review &amp; Send Order
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close checkout"
            onClick={closeCheckout}
            className="flex h-10 w-10 items-center justify-center border border-[#D4AF37]/30 text-[#FFF5DF] hover:border-[#FFD166] hover:text-[#FFD166]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="p-10 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-[#FFD166]" />
            <h3 className="mt-4 font-display text-2xl text-[#FFF5DF]">
              Your cart is empty
            </h3>
            <p className="mt-2 text-sm text-[#B8BDC7]">
              Please add at least one dish before placing a WhatsApp order.
            </p>
            <button
              type="button"
              onClick={closeCheckout}
              className="mt-6 border border-[#D4AF37] bg-[#D4AF37] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[#03070D]"
            >
              Back to Menu
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="grid gap-6 p-6 lg:grid-cols-12"
          >
            {/* Left: Customer Form */}
            <div className="space-y-4 lg:col-span-7">
              <div>
                <label
                  htmlFor="checkout-fullName"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#B8BDC7]"
                >
                  Full Name *
                </label>
                <input
                  id="checkout-fullName"
                  type="text"
                  placeholder="e.g. Ranjeet Kumar"
                  {...register("fullName")}
                  className="mt-1.5 w-full border border-[#D4AF37]/30 bg-[#03070D] px-3.5 py-2.5 text-base text-[#FFF5DF] placeholder:text-[#B8BDC7]/40 focus:border-[#FFD166] focus:outline-none sm:text-sm"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-rose-400">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-mobileNumber"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#B8BDC7]"
                >
                  Mobile Number *
                </label>
                <input
                  id="checkout-mobileNumber"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="10-digit WhatsApp / mobile number"
                  {...register("mobileNumber")}
                  className="mt-1.5 w-full border border-[#D4AF37]/30 bg-[#03070D] px-3.5 py-2.5 text-base text-[#FFF5DF] placeholder:text-[#B8BDC7]/40 focus:border-[#FFD166] focus:outline-none sm:text-sm"
                />
                {errors.mobileNumber && (
                  <p className="mt-1 text-xs text-rose-400">{errors.mobileNumber.message}</p>
                )}
              </div>

              {/* Order Type */}
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#B8BDC7]">
                  Order Type *
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-3">
                  <label
                    className={`flex cursor-pointer items-center justify-center border px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
                      values.orderType === "pickup"
                        ? "border-[#FFD166] bg-[#D4AF37] text-[#03070D]"
                        : "border-[#D4AF37]/30 bg-[#03070D] text-[#FFF5DF]"
                    }`}
                  >
                    <input
                      type="radio"
                      value="pickup"
                      {...register("orderType")}
                      className="sr-only"
                    />
                    Shop Pickup
                  </label>

                  <label
                    className={`flex cursor-pointer items-center justify-center border px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
                      values.orderType === "delivery"
                        ? "border-[#FFD166] bg-[#D4AF37] text-[#03070D]"
                        : "border-[#D4AF37]/30 bg-[#03070D] text-[#FFF5DF]"
                    }`}
                  >
                    <input
                      type="radio"
                      value="delivery"
                      {...register("orderType")}
                      className="sr-only"
                    />
                    Delivery Request
                  </label>
                </div>
                {values.orderType === "delivery" && (
                  <p className="mt-2 border-l-2 border-[#FF8214] pl-3 text-xs text-[#FFD166]">
                    Note: Delivery availability &amp; charges depend on distance and require confirmation from Sonu Chowmin Dukan on WhatsApp.
                  </p>
                )}
              </div>

              {values.orderType === "pickup" ? (
                <div>
                  <label
                    htmlFor="checkout-pickupTime"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#B8BDC7]"
                  >
                    Preferred Pickup Time (4:00 PM – 10:00 PM)
                  </label>
                  <input
                    id="checkout-pickupTime"
                    type="text"
                    placeholder="e.g. 6:30 PM"
                    {...register("preferredPickupTime")}
                    className="mt-1.5 w-full border border-[#D4AF37]/30 bg-[#03070D] px-3.5 py-2.5 text-base text-[#FFF5DF] placeholder:text-[#B8BDC7]/40 focus:border-[#FFD166] focus:outline-none sm:text-sm"
                  />
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="checkout-deliveryAddress"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#B8BDC7]"
                  >
                    Delivery Address *
                  </label>
                  <textarea
                    id="checkout-deliveryAddress"
                    rows={2}
                    placeholder="House / Street / Landmark near Digwadih, Jealgora..."
                    {...register("deliveryAddress")}
                    className="mt-1.5 w-full border border-[#D4AF37]/30 bg-[#03070D] px-3.5 py-2.5 text-base text-[#FFF5DF] placeholder:text-[#B8BDC7]/40 focus:border-[#FFD166] focus:outline-none sm:text-sm"
                  />
                  {errors.deliveryAddress && (
                    <p className="mt-1 text-xs text-rose-400">
                      {errors.deliveryAddress.message}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="checkout-instructions"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#B8BDC7]"
                >
                  Special Instructions (Optional)
                </label>
                <textarea
                  id="checkout-instructions"
                  rows={2}
                  placeholder="Extra spicy, less oil, no onion, etc."
                  {...register("specialInstructions")}
                  className="mt-1.5 w-full border border-[#D4AF37]/30 bg-[#03070D] px-3.5 py-2.5 text-base text-[#FFF5DF] placeholder:text-[#B8BDC7]/40 focus:border-[#FFD166] focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            {/* Right: Order Summary + Live WhatsApp Message Preview */}
            <div className="flex flex-col justify-between border border-[#D4AF37]/25 bg-[#03070D]/85 p-5 lg:col-span-5">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                  Order Summary
                </h3>
                <ul className="mt-3 max-h-36 space-y-2 overflow-y-auto border-b border-[#D4AF37]/15 pb-3 text-xs">
                  {items.map((item) => (
                    <li key={item.key} className="flex justify-between gap-2 text-[#FFF5DF]">
                      <span>
                        {item.name}
                        {item.portionKey !== "single" ? ` (${item.portionLabel})` : ""} ×{" "}
                        {item.quantity}
                      </span>
                      <span className="font-semibold text-[#FFD166]">
                        {formatINR(calculateLineTotal(item.unitPrice, item.quantity))}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-xs uppercase tracking-widest text-[#B8BDC7]">
                    Total Amount
                  </span>
                  <span className="font-display text-2xl font-bold text-[#FFD166]">
                    {formatINR(subtotal)}
                  </span>
                </div>

                <div className="mt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B8BDC7]">
                    WhatsApp Message Preview
                  </p>
                  <pre className="mt-1.5 max-h-40 overflow-y-auto whitespace-pre-wrap border border-[#D4AF37]/20 bg-[#061426] p-3 font-mono text-[11px] leading-relaxed text-[#B8BDC7]">
                    {messagePreview}
                  </pre>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 border border-[#25D366] bg-[#25D366] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#03070D] transition hover:brightness-110"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Send Order on WhatsApp</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
                <p className="text-center text-[11px] leading-snug text-[#B8BDC7]">
                  Opens WhatsApp with your pre-filled order. Your order is confirmed only after restaurant reply.
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
