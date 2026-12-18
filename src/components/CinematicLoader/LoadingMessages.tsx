"use client";

import { AnimatePresence, motion } from "framer-motion";

interface LoadingStage {
  min: number;
  max: number;
  english: string;
  hinglish: string;
}

const STAGES: LoadingStage[] = [
  { min: 0, max: 24, english: "Heating the Wok...", hinglish: "Kadhai garam ho rahi hai..." },
  { min: 25, max: 54, english: "Preparing Fresh Ingredients...", hinglish: "Taazi sabziyan taiyaar..." },
  { min: 55, max: 84, english: "Adding a Little Spice...", hinglish: "Masale ka magic..." },
  { min: 85, max: 100, english: "Your Flavour Journey Begins...", hinglish: "Swad ka safar shuru..." },
];

export function getLoadingStage(progress: number): LoadingStage {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  return (
    STAGES.find((s) => clamped >= s.min && clamped <= s.max) ??
    STAGES[STAGES.length - 1]
  );
}

export function LoadingMessages({
  progress,
  hinglish = false,
}: {
  progress: number;
  hinglish?: boolean;
}) {
  const stage = getLoadingStage(progress);
  const primaryText = hinglish ? stage.hinglish : stage.english;
  const secondaryText = hinglish ? stage.english : stage.hinglish;

  return (
    <div className="relative flex min-h-14 flex-col items-center justify-center text-center">
      <AnimatePresence mode="wait">
        <motion.div
          key={stage.min}
          initial={{ opacity: 0, y: 8, filter: "blur(6px)", letterSpacing: "0.06em" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)", letterSpacing: "0.14em" }}
          exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="space-y-1"
        >
          <p className="font-serif text-lg text-[#FFF5E1] sm:text-xl">
            {primaryText}
          </p>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#D4AF37]/80">
            {secondaryText}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
