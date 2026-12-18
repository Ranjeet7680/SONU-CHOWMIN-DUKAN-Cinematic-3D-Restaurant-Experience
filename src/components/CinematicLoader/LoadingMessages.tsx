"use client";

import { AnimatePresence, motion } from "framer-motion";

interface LoadingStage {
  min: number;
  max: number;
  english: string;
  hinglish: string;
}

const STAGES: LoadingStage[] = [
  { min: 0, max: 9, english: "Something delicious is coming...", hinglish: "Swad ka safar shuru..." },
  { min: 10, max: 19, english: "Heating up the wok...", hinglish: "Kadhai garam ho rahi hai..." },
  { min: 20, max: 29, english: "Chopping fresh vegetables...", hinglish: "Taazi sabziyan taiyaar..." },
  { min: 30, max: 39, english: "Tossing the noodles...", hinglish: "Garama-garam noodles toss..." },
  { min: 40, max: 49, english: "Adding a little spice...", hinglish: "Masale ka magic..." },
  { min: 50, max: 59, english: "Rolling your favourites...", hinglish: "Flaky rolls ban rahe hain..." },
  { min: 60, max: 69, english: "Turning up the heat...", hinglish: "Tez aanch par tadka..." },
  { min: 70, max: 79, english: "Mixing flavours...", hinglish: "Asli desi swad..." },
  { min: 80, max: 89, english: "Almost ready to serve...", hinglish: "Bas thoda sa intezaar..." },
  { min: 90, max: 99, english: "Just one final toss...", hinglish: "Aakhiri Wok toss..." },
  { min: 100, max: 100, english: "Your cravings are ready!", hinglish: "Aapka favourite ready hai!" },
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
