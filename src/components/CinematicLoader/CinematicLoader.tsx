"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";
import { LoadingMessages } from "@/components/CinematicLoader/LoadingMessages";
import { WarningIntro } from "@/components/CinematicLoader/WarningIntro";

interface CinematicLoaderProps {
  onComplete: () => void;
}

/**
 * Lightweight 2D canvas layer for rising golden embers and soft steam wisps.
 * Uses zero WebGL contexts so hero/showcase 3D scenes never compete on startup.
 */
function EmbersAndSteamCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const embers = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: canvas.height * (0.35 + Math.random() * 0.65),
      vy: 0.45 + (i % 5) * 0.22,
      vx: (Math.random() - 0.5) * 0.35,
      r: 1.2 + (i % 3) * 0.8,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const steam = Array.from({ length: 12 }, (_, i) => ({
      xOffset: (i - 5.5) * 22,
      progress: i / 12,
      speed: 0.004 + (i % 3) * 0.0012,
      size: 26 + (i % 4) * 10,
    }));

    let raf = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2 - 40;

      // Soft rising steam plumes from the center wok crest
      for (const s of steam) {
        s.progress = (s.progress + s.speed) % 1;
        const y = cy - s.progress * 150;
        const x = cx + s.xOffset + Math.sin(s.progress * 6.28) * 14;
        const alpha = Math.sin(s.progress * Math.PI) * 0.08;
        const r = s.size * (0.7 + s.progress * 1.1);
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, `rgba(255, 245, 225, ${alpha})`);
        grad.addColorStop(1, "rgba(255, 245, 225, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating golden embers
      for (const e of embers) {
        e.y -= e.vy;
        e.x += e.vx + Math.sin(e.y * 0.015) * 0.25;
        if (e.y < -10) {
          e.y = canvas.height + 10;
          e.x = Math.random() * canvas.width;
        }
        ctx.fillStyle = `rgba(255, 209, 102, ${e.alpha})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    />
  );
}

export function CinematicLoader({ onComplete }: CinematicLoaderProps) {
  const perf = useDevicePerformance();
  const [phase, setPhase] = useState<"loading" | "warning" | "done">("loading");
  const [progress, setProgress] = useState(1);
  const [hinglish, setHinglish] = useState(false);

  const completedRef = useRef(false);
  const assetsReadyRef = useRef(false);

  useEffect(() => {
    if (perf.reducedMotion) {
      setPhase("done");
      onComplete();
      return;
    }

    // Track real hero backdrop image + fonts readiness without blocking the main thread
    let heroLoaded = false;
    let fontsLoaded = false;

    const markReadyCheck = () => {
      if (heroLoaded && fontsLoaded) {
        assetsReadyRef.current = true;
      }
    };

    const heroImg = new window.Image();
    heroImg.onload = () => {
      heroLoaded = true;
      markReadyCheck();
    };
    heroImg.onerror = () => {
      heroLoaded = true;
      markReadyCheck();
    };
    heroImg.src = "/images/hero-chowmin-scene.jpg";

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        fontsLoaded = true;
        markReadyCheck();
      });
    } else {
      fontsLoaded = true;
    }

    // Safety readiness cap if image/font callbacks delay
    const readyCap = window.setTimeout(() => {
      assetsReadyRef.current = true;
    }, 1100);

    let raf = 0;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      // Smoothly reach ~88% over 1.0s, then glide to 100% once assetsReadyRef is true
      const timeProgress = Math.min(88, (elapsed / 1000) * 88);
      const target = assetsReadyRef.current
        ? Math.min(100, Math.max(timeProgress, 88 + ((elapsed - 700) / 450) * 12))
        : timeProgress;

      const rounded = Math.max(1, Math.min(100, Math.round(target)));
      setProgress(rounded);

      if (rounded >= 100 && !completedRef.current) {
        completedRef.current = true;
        window.setTimeout(() => {
          setPhase((curr) => (curr === "loading" ? "warning" : curr));
        }, 220);
        return;
      }

      if (elapsed < 3200) {
        raf = requestAnimationFrame(step);
      } else if (!completedRef.current) {
        completedRef.current = true;
        setProgress(100);
        setPhase((curr) => (curr === "loading" ? "warning" : curr));
      }
    };

    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(readyCap);
    };
  }, [perf.reducedMotion, onComplete]);

  const finishAll = () => {
    setPhase("done");
    onComplete();
  };

  if (phase === "done") return null;

  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <AnimatePresence mode="wait" initial={false}>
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
          {/* Fast 2D Embers & Rising Steam */}
          <EmbersAndSteamCanvas />

          {/* Ambient Radial Warmth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.16)_0%,rgba(217,56,36,0.06)_48%,transparent_75%)] blur-3xl"
          />

          {/* Top Brand Identity (Visible Immediately on SSR) */}
          <div className="relative z-10 mb-6 text-center">
            <p className="font-display text-lg font-bold tracking-[0.28em] text-[#FFF5E1] sm:text-xl">
              SONU CHOWMIN DUKAN
            </p>
            <p className="mt-1 font-script text-2xl text-[#FFD166]">
              Desi Taste. Legendary Flavour.
            </p>
          </div>

          {/* Circular Golden Progress Ring + Instant Crest + Animated Chopsticks */}
          <div className="relative z-10 flex h-60 w-60 items-center justify-center sm:h-64 sm:w-64">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
              viewBox="0 0 240 240"
            >
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                stroke="rgba(212, 175, 55, 0.16)"
                strokeWidth="2"
              />
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                stroke="#D4AF37"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-100 ease-out"
              />
            </svg>

            {/* Immediate Visible Crest Emblem inside Ring */}
            <div className="relative h-40 w-40 overflow-hidden rounded-full border border-[#D4AF37]/60 bg-[#0B121D] shadow-[0_0_50px_rgba(212,175,55,0.28)] sm:h-44 sm:w-44">
              <Image
                src="/logo/sonu-emblem.jpg"
                alt="Sonu Chowmin Dukan Golden Emblem"
                fill
                priority
                className="object-cover"
                sizes="176px"
              />
              {/* Metallic Light Sweep */}
              <motion.div
                aria-hidden="true"
                initial={{ x: "-130%" }}
                animate={{ x: "140%" }}
                transition={{ duration: 1.25, repeat: Infinity, repeatDelay: 0.45 }}
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#FFD166]/40 to-transparent"
              />
            </div>

            {/* Animated Floating Chopsticks & Noodle Strands Overlay */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 120 60"
              className="pointer-events-none absolute -top-3 h-12 w-24"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <line x1="24" y1="8" x2="96" y2="26" stroke="#D4AF37" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="30" y1="4" x2="98" y2="18" stroke="#FFD166" strokeWidth="2.4" strokeLinecap="round" />
              <path
                d="M52 17 Q46 36 53 54 M60 19 Q66 36 60 54 M68 21 Q62 37 69 54"
                fill="none"
                stroke="#FFD166"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </motion.svg>
          </div>

          {/* Smooth Percentage Counter */}
          <div className="relative z-10 mt-4 flex items-start justify-center tabular-nums select-none">
            <span className="font-display text-6xl leading-none font-light tracking-tight text-[#FFF5E1] sm:text-7xl">
              {progress}
            </span>
            <span className="mt-1 ml-1 font-display text-xl text-[#D4AF37]">%</span>
          </div>

          {/* Dynamic Progress Messages */}
          <div className="relative z-10 mt-3">
            <LoadingMessages progress={progress} hinglish={hinglish} />
          </div>

          {/* Hinglish Toggle & Skip */}
          <div className="relative z-10 mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setHinglish((v) => !v)}
              className="border border-[#D4AF37]/35 bg-[#080B10]/80 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.2em] text-[#A5A5A5] transition hover:border-[#FFD166] hover:text-[#FFD166]"
            >
              {hinglish ? "English" : "Hinglish"}
            </button>
            <button
              type="button"
              onClick={finishAll}
              className="border border-[#D4AF37]/50 bg-[#080B10]/80 px-5 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFF5E1] transition hover:border-[#FFD166] hover:bg-[#D4AF37]/15"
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
