"use client";

import { useEffect, useState } from "react";
import { MessageSquare, Mic, X, Sparkles } from "lucide-react";
import { useAIStore } from "@/store/aiStore";
import { useCartStore } from "@/store/cartStore";
import { calculateCartCount } from "@/utils/pricing";
import { AudioVisualizer } from "@/components/ai/AudioVisualizer";

export function FloatingAIOrb() {
  const isChatOpen = useAIStore((s) => s.isChatOpen);
  const isVoiceOpen = useAIStore((s) => s.isVoiceOpen);
  const orbState = useAIStore((s) => s.orbState);
  const proactiveEnabled = useAIStore((s) => s.proactiveEnabled);
  const setProactiveEnabled = useAIStore((s) => s.setProactiveEnabled);
  const openChat = useAIStore((s) => s.openChat);
  const openVoice = useAIStore((s) => s.openVoice);

  const cartItems = useCartStore((s) => s.items);
  const cartCount = calculateCartCount(cartItems);

  const [expanded, setExpanded] = useState(false);
  const [proactiveVisible, setProactiveVisible] = useState(false);

  useEffect(() => {
    if (!proactiveEnabled || isChatOpen || isVoiceOpen) {
      setProactiveVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setProactiveVisible(true), 8000);
    return () => window.clearTimeout(timer);
  }, [proactiveEnabled, isChatOpen, isVoiceOpen]);

  if (isChatOpen || isVoiceOpen) return null;

  const proactiveTip =
    cartCount > 0
      ? `Your cart currently contains ${cartCount} ${cartCount === 1 ? "item" : "items"}. Ready for WhatsApp?`
      : "Looking for something delicious under ₹100?";

  // Lift orb above MobileCheckoutBar when cart has items so buttons never collide on mobile
  const mobileBottomClass =
    cartCount > 0
      ? "bottom-[calc(8.75rem+env(safe-area-inset-bottom))]"
      : "bottom-[calc(4.5rem+env(safe-area-inset-bottom))]";

  return (
    <div
      className={`fixed right-3 z-40 flex flex-col items-end gap-2 lg:right-6 lg:bottom-6 ${mobileBottomClass}`}
    >
      {/* Subtle Dot-style proactive pill (desktop only so mobile CTAs stay unobstructed) */}
      {proactiveVisible && !expanded && (
        <div className="hidden max-w-xs items-center gap-2 border border-[#D4AF37]/40 bg-[#080B10]/95 px-3 py-2 text-xs text-[#FFF5E1] shadow-xl backdrop-blur-md lg:flex">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FFD166]" />
          <button
            type="button"
            onClick={openChat}
            className="text-left leading-snug hover:text-[#FFD166]"
          >
            {proactiveTip}
          </button>
          <button
            type="button"
            aria-label="Disable proactive suggestions"
            onClick={() => {
              setProactiveVisible(false);
              setProactiveEnabled(false);
            }}
            className="p-1 text-[#A5A5A5] hover:text-white"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Expanded Mini Companion Card */}
      {expanded && (
        <div className="w-[min(18rem,calc(100vw-1.5rem))] border border-[#D4AF37]/45 bg-[#080B10]/95 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D4AF37]">
                Your Personal Food Companion
              </p>
              <h3 className="mt-1 font-display text-lg font-bold text-[#FFF5E1]">
                Hi, I&apos;m Sonu AI
              </h3>
              <p className="text-xs text-[#A5A5A5]">
                Ask me anything about our food.
              </p>
            </div>
            <button
              type="button"
              aria-label="Minimize Sonu AI card"
              onClick={() => setExpanded(false)}
              className="p-1 text-[#A5A5A5] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={openChat}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#D4AF37] bg-[#D4AF37] px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#080B10]"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Chat</span>
            </button>

            <button
              type="button"
              onClick={openVoice}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#D4AF37]/50 bg-[#0B121D] px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#FFD166] hover:border-[#FFD166]"
            >
              <Mic className="h-3.5 w-3.5" />
              <span>Talk</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating 3D Liquid Gold Orb Trigger (compact on mobile, larger on desktop) */}
      <button
        type="button"
        aria-label="Open Sonu AI Food Companion"
        onClick={() => setExpanded((v) => !v)}
        className="group relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-[#D4AF37]/60 bg-[radial-gradient(circle_at_35%_30%,#FFD166_0%,#C79622_48%,#080B10_100%)] shadow-[0_10px_30px_rgba(212,175,55,0.35)] backdrop-blur-md transition active:scale-95 hover:scale-105 hover:border-[#FFD166] lg:h-20 lg:w-20"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center text-[#080B10]/80"
        >
          <Sparkles className="h-5 w-5 lg:h-6 lg:w-6" />
        </span>
        <div className="relative z-10 h-full w-full">
          <AudioVisualizer orbState={orbState} size="sm" />
        </div>
        <span className="sr-only">Sonu AI</span>
      </button>
    </div>
  );
}
