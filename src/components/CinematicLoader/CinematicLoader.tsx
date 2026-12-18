"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { RESTAURANT } from "@/data/restaurant";

interface CinematicLoaderProps {
  onComplete: () => void;
}

export function CinematicLoader({ onComplete }: CinematicLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Fast, non-blocking loading animation (does not artificially stall page)
    let frame = 0;
    const start = performance.now();
    const duration = 1150;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        frame = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 180);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onComplete]);

  const handleSkip = () => {
    setVisible(false);
    onComplete();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Loading Sonu Chowmin Dukan"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5, ease: "easeInOut" } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#03070D] px-6"
        >
          {/* Ambient golden radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[380px] w-[380px] rounded-full bg-[#D4AF37]/10 blur-[110px]"
          />

          {/* Floating warm embers */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 14 }, (_, i) => (
              <motion.span
                key={i}
                initial={{
                  opacity: 0,
                  y: 120,
                  x: (i - 7) * 45,
                  scale: 0.5,
                }}
                animate={{
                  opacity: [0, 0.85, 0],
                  y: -180,
                  x: (i - 7) * 45 + (i % 2 === 0 ? 18 : -18),
                  scale: [0.5, 1.1, 0.3],
                }}
                transition={{
                  duration: 2.4 + (i % 4) * 0.4,
                  repeat: Infinity,
                  delay: i * 0.14,
                  ease: "easeOut",
                }}
                className="absolute bottom-1/4 left-1/2 h-1.5 w-1.5 rounded-full bg-[#FF8214] shadow-[0_0_8px_#FFD166]"
              />
            ))}
          </div>

          {/* 3D Metallic Logo Emblem with sweeping golden light & subtle rotation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.86, rotateY: -22 }}
            animate={{ opacity: 1, scale: 1, rotateY: [0, 8, 0] }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative mb-8 flex h-36 w-36 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#061426] shadow-[0_0_50px_rgba(212,175,55,0.2)] sm:h-44 sm:w-44"
          >
            <div className="relative h-28 w-28 overflow-hidden rounded-full sm:h-36 sm:w-36">
              <Image
                src="/logo/sonu-emblem.jpg"
                alt="Sonu Chowmin Dukan metallic crest"
                fill
                priority
                className="object-cover"
                sizes="144px"
              />
            </div>

            {/* Sweeping golden light */}
            <motion.div
              aria-hidden="true"
              initial={{ x: "-130%" }}
              animate={{ x: "140%" }}
              transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.6 }}
              className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-[#FFD166]/35 to-transparent"
            />
          </motion.div>

          {/* Brand wordmark */}
          <p className="font-display text-center text-2xl tracking-[0.26em] text-[#FFF5DF] sm:text-3xl">
            {RESTAURANT.name}
          </p>

          {/* Loading Text */}
          <p className="mt-3 font-serif text-lg italic text-[#FFD166] sm:text-xl">
            Something delicious is cooking...
          </p>

          {/* Progress Bar + Percentage */}
          <div className="mt-7 flex w-64 flex-col items-center gap-2">
            <div className="h-[2px] w-full overflow-hidden bg-[#0C1C32]">
              <div
                className="h-full bg-gradient-to-r from-[#D4AF37] via-[#FFD166] to-[#FF8214] transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="font-mono text-xs tracking-widest text-[#B8BDC7]">
              {progress}%
            </span>
          </div>

          {/* Skip button */}
          <button
            type="button"
            onClick={handleSkip}
            className="mt-8 border border-[#D4AF37]/40 px-5 py-2 text-xs font-medium uppercase tracking-[0.2em] text-[#FFF5DF] transition hover:border-[#FFD166] hover:bg-[#D4AF37]/10 focus-visible:outline-2 focus-visible:outline-[#FFD166]"
          >
            Skip Intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
