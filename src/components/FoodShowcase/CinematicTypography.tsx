"use client";

import { AnimatePresence, motion } from "framer-motion";

interface CinematicTypographyProps {
  word: string;
}

export function CinematicTypography({ word }: CinematicTypographyProps) {
  const letters = Array.from(word);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-8 z-0 flex items-center justify-center overflow-hidden select-none sm:bottom-6 lg:inset-0 lg:items-end lg:pb-10"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={word}
          initial={{ opacity: 0, y: 26, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -24, scale: 1.03 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex justify-center whitespace-nowrap font-display text-[17vw] leading-[0.84] font-bold tracking-tight sm:text-[15vw] lg:text-[14vw]"
        >
          {letters.map((char, idx) => (
            <motion.span
              key={`${word}-${idx}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: idx * 0.03,
                duration: 0.35,
                ease: "easeOut",
              }}
              className="inline-block bg-gradient-to-b from-[#FFF5E1]/20 via-[#D4AF37]/24 to-[#03070D]/5 bg-clip-text text-transparent"
            >
              {char}
            </motion.span>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
