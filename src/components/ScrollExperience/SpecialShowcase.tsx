"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { ArrowDown } from "lucide-react";

export function SpecialShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const leftX = useTransform(scrollYProgress, [0, 0.5, 1], [-120, 0, -40]);
  const rightX = useTransform(scrollYProgress, [0, 0.5, 1], [120, 0, 40]);
  const bottomY = useTransform(scrollYProgress, [0, 0.5, 1], [130, 0, -30]);
  const floatRotate = useTransform(scrollYProgress, [0, 1], [-10, 12]);

  return (
    <section
      ref={sectionRef}
      aria-label="Signature showcase"
      className="relative flex min-h-[95svh] items-center justify-center overflow-hidden bg-[#03070D] px-5 py-24 sm:px-8"
    >
      {/* Subtle Navy Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(12,28,50,0.75)_0%,#03070D_72%)]"
      />

      {/* Floating Dish: Chowmin Bowl from Left */}
      <motion.div
        style={{ x: leftX, rotate: floatRotate }}
        className="pointer-events-none absolute top-16 -left-10 z-10 h-44 w-44 overflow-hidden rounded-full border border-[#D4AF37]/30 shadow-[0_25px_70px_rgba(0,0,0,0.8)] sm:top-24 sm:left-8 sm:h-64 sm:w-64 lg:h-76 lg:w-76"
      >
        <Image
          src="/images/chicken-chowmin.jpg"
          alt="Chicken Chowmin"
          fill
          className="object-cover"
          sizes="(max-width: 768px) 176px, 304px"
        />
      </motion.div>

      {/* Floating Dish: Chicken Egg Roll from Right */}
      <motion.div
        style={{ x: rightX }}
        className="pointer-events-none absolute top-28 -right-10 z-10 h-44 w-44 overflow-hidden rounded-full border border-[#D4AF37]/30 shadow-[0_25px_70px_rgba(0,0,0,0.8)] sm:top-20 sm:right-10 sm:h-64 sm:w-64 lg:h-76 lg:w-76"
      >
        <Image
          src="/images/chicken-egg-roll.jpg"
          alt="Chicken Egg Roll"
          fill
          className="object-cover"
          sizes="(max-width: 768px) 176px, 304px"
        />
      </motion.div>

      {/* Floating Dish: Manchurian from Bottom */}
      <motion.div
        style={{ y: bottomY }}
        className="pointer-events-none absolute -bottom-10 left-1/2 z-10 h-40 w-40 -translate-x-1/2 overflow-hidden rounded-full border border-[#D4AF37]/30 shadow-[0_25px_70px_rgba(0,0,0,0.8)] sm:bottom-8 sm:h-56 sm:w-56"
      >
        <Image
          src="/images/manchurian.jpg"
          alt="Manchurian"
          fill
          className="object-cover"
          sizes="(max-width: 768px) 160px, 224px"
        />
      </motion.div>

      {/* Floating Sauce Droplet & Onion Accents */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="absolute top-1/3 left-1/4 h-3 w-3 rounded-full bg-[#B8140C] shadow-[0_0_16px_#FF8214]" />
        <span className="absolute right-1/4 bottom-1/3 h-4 w-4 rounded-full border-2 border-[#E6B8C9]/60" />
        <span className="absolute top-1/4 right-1/3 h-2.5 w-2.5 rounded-full bg-[#FFD166]/80" />
      </div>

      {/* Giant Center Typography */}
      <div className="relative z-20 mx-auto max-w-5xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#D4AF37]">
          DIGWADIH STREET CRAFT
        </p>
        <h2 className="mt-4 font-display text-[52px] leading-[0.95] font-bold tracking-tight text-[#FFF5DF] sm:text-[86px] lg:text-[112px]">
          <span className="block">Noodles.</span>
          <span className="block font-serif font-normal italic text-[#FFD166]">
            Rolls.
          </span>
          <span className="block">Happiness.</span>
        </h2>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() =>
              document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth" })
            }
            className="inline-flex items-center gap-3 border border-[#D4AF37]/50 bg-[#061426]/85 px-6 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#FFF5DF] transition hover:border-[#FFD166] hover:bg-[#D4AF37]/15"
          >
            <span>Explore 3D Gallery</span>
            <ArrowDown className="h-4 w-4 text-[#FFD166]" />
          </button>
        </div>
      </div>
    </section>
  );
}
