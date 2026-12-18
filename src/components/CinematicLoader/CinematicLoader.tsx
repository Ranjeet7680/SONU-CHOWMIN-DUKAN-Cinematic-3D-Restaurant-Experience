"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import * as THREE from "three";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";
import { LoadingMessages } from "@/components/CinematicLoader/LoadingMessages";
import { WarningIntro } from "@/components/CinematicLoader/WarningIntro";

interface CinematicLoaderProps {
  onComplete: () => void;
}

export function CinematicLoader({ onComplete }: CinematicLoaderProps) {
  const perf = useDevicePerformance();
  const [phase, setPhase] = useState<"loading" | "warning" | "done">("loading");
  const [progress, setProgress] = useState(0);
  const [hinglish, setHinglish] = useState(false);
  const targetRef = useRef(0);

  useEffect(() => {
    if (perf.reducedMotion) {
      setPhase("done");
      onComplete();
      return;
    }

    const manager = new THREE.LoadingManager();
    const textureLoader = new THREE.TextureLoader(manager);

    manager.onProgress = (_url, itemsLoaded, itemsTotal) => {
      const realPct = itemsTotal > 0 ? Math.round((itemsLoaded / itemsTotal) * 100) : 100;
      targetRef.current = Math.max(targetRef.current, realPct);
    };
    manager.onLoad = () => {
      targetRef.current = 100;
    };
    manager.onError = () => {
      targetRef.current = 100;
    };

    textureLoader.load(
      "/images/hero-chowmin-scene.jpg",
      () => {},
      undefined,
      () => {
        targetRef.current = 100;
      }
    );

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        targetRef.current = Math.max(targetRef.current, 75);
      });
    }

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const baseline = Math.min(92, (elapsed / 900) * 92);
      const goal = targetRef.current >= 100 ? 100 : Math.max(baseline, targetRef.current);

      setProgress((prev) => {
        const next = prev + Math.max(1, (goal - prev) * 0.22);
        const clamped = goal >= 100 && next > 98.5 ? 100 : Math.min(100, Math.round(next));
        if (clamped >= 100) {
          window.setTimeout(() => {
            setPhase((curr) => (curr === "loading" ? "warning" : curr));
          }, 320);
          return 100;
        }
        return clamped;
      });

      if (elapsed < 4000) {
        raf = requestAnimationFrame(tick);
      } else {
        targetRef.current = 100;
        setProgress(100);
        setPhase((curr) => (curr === "loading" ? "warning" : curr));
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [perf.reducedMotion, onComplete]);

  const finishAll = () => {
    setPhase("done");
    onComplete();
  };

  if (phase === "done") return null;

  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <AnimatePresence mode="wait">
      {phase === "loading" && (
        <motion.div
          key="loader-stage"
          role="status"
          aria-live="polite"
          aria-label="Loading Sonu Chowmin Dukan"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: "easeInOut" } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#080B10] px-6"
        >
          {/* Ambient radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-[#D4AF37]/10 blur-[120px]"
          />

          {/* Circular Golden Progress Ring + Golden Logo + Animated Chopsticks & Noodle Strands */}
          <div className="relative flex h-52 w-52 items-center justify-center">
            <svg
              aria-hidden="true"
              className="absolute inset-0 h-full w-full -rotate-90"
              viewBox="0 0 200 200"
            >
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="rgba(212, 175, 55, 0.16)"
                strokeWidth="2.5"
              />
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="#D4AF37"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-150 ease-out"
              />
            </svg>

            {/* Golden Restaurant Logo inside Circular Ring */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="relative h-32 w-32 overflow-hidden rounded-full border border-[#D4AF37]/50 bg-[#0B121D] shadow-[0_0_40px_rgba(212,175,55,0.22)]"
            >
              <Image
                src="/logo/sonu-emblem.jpg"
                alt="Sonu Chowmin Dukan golden crest"
                fill
                priority
                className="object-cover"
                sizes="128px"
              />
              {/* Animated metallic sweep */}
              <motion.div
                aria-hidden="true"
                initial={{ x: "-130%" }}
                animate={{ x: "140%" }}
                transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 0.7 }}
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#FFD166]/35 to-transparent"
              />
            </motion.div>

            {/* Animated Chopsticks & Noodle Strands SVG Accent */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 120 60"
              className="pointer-events-none absolute -top-4 h-12 w-24 text-[#FFD166]"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <line x1="25" y1="8" x2="96" y2="28" stroke="#D4AF37" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="30" y1="4" x2="98" y2="20" stroke="#FFD166" strokeWidth="2.2" strokeLinecap="round" />
              <path
                d="M50 18 Q44 36 52 54 M58 20 Q65 36 58 54 M66 22 Q60 38 68 54"
                fill="none"
                stroke="#FFD166"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </motion.svg>
          </div>

          {/* Percentage Readout */}
          <div className="mt-4 flex items-start justify-center select-none">
            <span className="font-display text-6xl leading-none font-light tracking-tight text-[#FFF5E1] sm:text-7xl">
              {progress}
            </span>
            <span className="mt-1 ml-1 font-display text-xl text-[#D4AF37]">%</span>
          </div>

          {/* Dynamic Loading Messages */}
          <div className="mt-4">
            <LoadingMessages progress={progress} hinglish={hinglish} />
          </div>

          {/* Hinglish Toggle & Skip */}
          <div className="mt-7 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setHinglish((v) => !v)}
              className="border border-[#D4AF37]/30 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.2em] text-[#A5A5A5] transition hover:border-[#FFD166] hover:text-[#FFD166]"
            >
              {hinglish ? "English" : "Hinglish"}
            </button>
            <button
              type="button"
              onClick={finishAll}
              className="border border-[#D4AF37]/45 px-5 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFF5E1] transition hover:border-[#FFD166] hover:bg-[#D4AF37]/15"
            >
              Skip Intro
            </button>
          </div>
        </motion.div>
      )}

      {phase === "warning" && (
        <WarningIntro key="warning-stage" onComplete={finishAll} onSkip={finishAll} />
      )}
    </AnimatePresence>
  );
}
