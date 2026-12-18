"use client";

import { MessageCircle, PhoneCall } from "lucide-react";
import { RESTAURANT } from "@/data/restaurant";

export function HumanSupport({ light = false }: { light?: boolean }) {
  return (
    <div
      className={`mt-3 border p-3.5 ${
        light
          ? "border-[#D4AF37]/50 bg-[#FFF8EB] text-[#061426]"
          : "border-[#D4AF37]/40 bg-[#0C1C32] text-[#FFF5DF]"
      }`}
    >
      <p className="text-xs font-semibold">
        Would you like to speak directly with Sonu Chowmin Dukan?
      </p>
      <p className="mt-1 text-[11px] opacity-80">
        {RESTAURANT.address.line1} {RESTAURANT.address.line2} ({RESTAURANT.hoursDisplay})
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={RESTAURANT.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 bg-[#25D366] px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#03070D]"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span>Chat on WhatsApp</span>
        </a>
        <a
          href={RESTAURANT.phoneHref}
          className="inline-flex items-center gap-1.5 border border-[#D4AF37] px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]"
        >
          <PhoneCall className="h-3.5 w-3.5" />
          <span>Call Restaurant</span>
        </a>
      </div>
    </div>
  );
}
