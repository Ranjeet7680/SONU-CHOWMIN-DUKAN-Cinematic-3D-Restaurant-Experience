"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";

interface WarningIntroProps {
  onComplete: () => void;
  onSkip: () => void;
}

export function WarningIntro({ onComplete, onSkip }: WarningIntroProps) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 1550);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  const words = ["This", "website", "might", "make", "you", "crave"];

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.12, transition: { duration: 0.45, ease: "easeInOut" } }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#050608] px-6 text-center"
    >
      {/* Slowly drifting background steam */}
      <motion.div
        aria-hidden="true"
        initial={{ y: 40, opacity: 0.15 }}
        animate={{ y: -60, opacity: 0.32 }}
        transition={{ duration: 1.6, ease: "easeOut" }}
        className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,209,102,0.16)_0%,rgba(255,130,20,0.06)_45%,transparent_72%)] blur-3xl"
      />

      <motion.div
        initial={{ scale: 0.96 }}
        animate={{ scale: 1.04 }}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-2xl"
      >
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-xs font-semibold uppercase tracking-[0.38em] text-[#FF8214]"
        >
          Warning
        </motion.p>

        <h2 className="mt-4 font-serif text-3xl leading-[1.2] font-light text-[#FFF5E1] sm:text-5xl">
          {words.map((word, idx) => (
            <motion.span
              key={word + idx}
              initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.12 + idx * 0.08, duration: 0.3 }}
              className="mr-2.5 inline-block"
            >
              {word}
            </motion.span>
          ))}
          <motion.span
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.65, duration: 0.35 }}
            className="gold-shimmer inline-block font-display font-semibold italic"
          >
            Chowmin.
          </motion.span>
        </h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.78 }}
          transition={{ delay: 0.85, duration: 0.4 }}
          className="mt-4 text-xs tracking-[0.22em] text-[#B8BDC7]"
        >
          Scrolling may cause serious cravings.
        </motion.p>
      </motion.div>

      <button
        type="button"
        onClick={onSkip}
        className="relative z-10 mt-12 border border-[#D4AF37]/40 px-5 py-2 text-xs font-medium uppercase tracking-[0.2em] text-[#FFF5E1] transition hover:border-[#FFD166] hover:bg-[#D4AF37]/10"
      >
        Skip Intro
      </button>
    </motion.div>
  );
}
