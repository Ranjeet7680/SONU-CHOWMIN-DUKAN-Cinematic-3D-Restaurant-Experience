"use client";

import Image from "next/image";
import { RESTAURANT } from "@/data/restaurant";

export function Footer() {
  return (
    <footer className="border-t border-[#D4AF37]/20 bg-[#03070D] pt-12 pb-24 lg:pb-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-5 text-center sm:px-8 md:flex-row md:text-left">
        <div className="flex items-center gap-3.5">
          <div className="relative h-10 w-10 overflow-hidden rounded-full border border-[#D4AF37]/50">
            <Image
              src="/logo/sonu-emblem.jpg"
              alt="Sonu Chowmin Dukan Emblem"
              fill
              className="object-cover"
              sizes="40px"
            />
          </div>
          <div>
            <p className="font-display text-base font-bold tracking-[0.18em] text-[#FFF5DF]">
              {RESTAURANT.name}
            </p>
            <p className="text-xs text-[#B8BDC7]">{RESTAURANT.tagline}</p>
          </div>
        </div>

        <div className="space-y-1 text-xs text-[#B8BDC7] md:text-right">
          <p>{RESTAURANT.footer.copyright}</p>
          <p className="text-[#D4AF37]">{RESTAURANT.footer.credit}</p>
        </div>
      </div>
    </footer>
  );
}
