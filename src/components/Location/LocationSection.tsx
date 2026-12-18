"use client";

import { useState } from "react";
import {
  MapPin,
  Clock,
  PhoneCall,
  MessageCircle,
  Copy,
  Check,
  Navigation,
} from "lucide-react";
import { RESTAURANT } from "@/data/restaurant";
import { useStoreStatus } from "@/hooks/useStoreStatus";

export function LocationSection() {
  const status = useStoreStatus();
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(RESTAURANT.address.full);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="visit-us"
      aria-labelledby="location-heading"
      className="relative border-t border-[#D4AF37]/20 bg-[#061426] py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
        {/* Left: Editorial Heading & Live Opening Status */}
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#D4AF37]">
            VISIT SONU CHOWMIN DUKAN
          </p>
          <h2
            id="location-heading"
            className="mt-3 font-display text-[42px] leading-[1.02] font-bold text-[#FFF5DF] sm:text-[64px] lg:text-[74px]"
          >
            Come Taste
            <span className="mt-1 block font-serif font-normal italic text-[#FFD166]">
              the Difference.
            </span>
          </h2>

          {/* Live Opening Hours Indicator */}
          <div className="mt-8 inline-flex items-center gap-3 border border-[#D4AF37]/35 bg-[#03070D]/80 px-4 py-3">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                status.isOpen
                  ? "animate-pulse bg-[#25D366] shadow-[0_0_10px_#25D366]"
                  : "bg-[#FF8214]"
              }`}
            />
            <div>
              <p className="text-sm font-semibold text-[#FFF5DF]">{status.label}</p>
              <p className="text-xs text-[#B8BDC7]">{status.detail}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap gap-3.5">
            <a
              href={RESTAURANT.mapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[#D4AF37] bg-[#D4AF37] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#03070D] transition hover:bg-[#FFD166]"
            >
              <Navigation className="h-4 w-4" />
              <span>Get Directions</span>
            </a>

            <a
              href={RESTAURANT.phoneHref}
              className="inline-flex items-center gap-2 border border-[#D4AF37]/45 bg-[#03070D]/70 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#FFF5DF] transition hover:border-[#FFD166] hover:text-[#FFD166]"
            >
              <PhoneCall className="h-4 w-4 text-[#D4AF37]" />
              <span>Call {RESTAURANT.phoneDisplay}</span>
            </a>

            <a
              href={RESTAURANT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[#25D366]/65 bg-[#03070D]/70 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#FFF5DF] transition hover:bg-[#25D366]/15"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Right: Complete Address & Timing Card */}
        <div className="border border-[#D4AF37]/30 bg-[#03070D]/90 p-7 sm:p-10 lg:col-span-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#D4AF37]/40 bg-[#0C1C32] text-[#FFD166]">
              <MapPin className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold text-[#FFF5DF]">
                {RESTAURANT.name}
              </h3>
              <address className="mt-2 space-y-0.5 text-base not-italic leading-relaxed text-[#B8BDC7]">
                <p>{RESTAURANT.address.line1}</p>
                <p>{RESTAURANT.address.line2}</p>
                <p>{RESTAURANT.address.line3}</p>
                <p>{RESTAURANT.address.line4}</p>
              </address>

              <button
                type="button"
                onClick={handleCopyAddress}
                className="mt-4 inline-flex items-center gap-2 border border-[#D4AF37]/35 bg-[#061426] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#FFD166] transition hover:border-[#FFD166]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#25D366]" />
                    <span>Address Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Address</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-5 border-t border-[#D4AF37]/20 pt-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 text-[#D4AF37]" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FFD166]">
                  Opening Hours
                </p>
                <p className="mt-1 text-sm text-[#FFF5DF]">{RESTAURANT.hoursDisplay}</p>
                <p className="text-xs text-[#B8BDC7]">
                  Open Time: {status.openTimeLabel} • Close: {status.closeTimeLabel} (IST)
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <PhoneCall className="mt-0.5 h-5 w-5 text-[#D4AF37]" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FFD166]">
                  Phone &amp; WhatsApp
                </p>
                <a
                  href={RESTAURANT.phoneHref}
                  className="mt-1 block text-sm text-[#FFF5DF] hover:text-[#FFD166]"
                >
                  {RESTAURANT.phoneDisplay}
                </a>
                <p className="text-xs text-[#B8BDC7]">Shop Pickup &amp; Order Inquiry</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
