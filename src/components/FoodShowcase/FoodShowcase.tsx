"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ArrowDown, Box, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import * as THREE from "three";
import { MENU_ITEMS } from "@/data/menu";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";
import { useInViewport } from "@/hooks/useInViewport";
import { useAIStore } from "@/store/aiStore";
import { FoodScene } from "@/scenes/FoodShowcase/FoodScene";
import { SteamParticles } from "@/scenes/shared/SteamParticles";
import { GoldenParticles } from "@/scenes/shared/GoldenParticles";
import { CinematicTypography } from "@/components/FoodShowcase/CinematicTypography";
import { ProductNavigator } from "@/components/FoodShowcase/ProductNavigator";
import { FoodTransition } from "@/components/FoodShowcase/FoodTransition";

gsap.registerPlugin(ScrollTrigger);

export function FoodShowcase() {
  const perf = useDevicePerformance();
  const containerRef = useRef<HTMLElement>(null);
  const dishCardRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const inView = useInViewport(containerRef, "320px 0px");
  const [activeIndex, setActiveIndex] = useState(0);
  const [transitionState, setTransitionState] = useState<"idle" | "switching">("idle");
  const [show3DModel, setShow3DModel] = useState(false);
  const pending3DCommand = useAIStore((s) => s.pending3DCommand);

  useEffect(() => {
    if (!pending3DCommand) return;
    if (pending3DCommand.type === "next_dish") {
      setActiveIndex((i) => Math.min(MENU_ITEMS.length - 1, i + 1));
    } else if (pending3DCommand.type === "prev_dish") {
      setActiveIndex((i) => Math.max(0, i - 1));
    }
  }, [pending3DCommand]);

  const switchToDish = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(MENU_ITEMS.length - 1, nextIdx));
    if (clamped === activeIndex) return;
    setTransitionState("switching");
    setActiveIndex(clamped);
    window.setTimeout(() => setTransitionState("idle"), 280);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el || perf.isMobile || perf.reducedMotion) return;

    // Desktop scroll-to-change food animation across all 12 items
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.4,
      onUpdate: (self) => {
        const nextIdx = Math.min(
          MENU_ITEMS.length - 1,
          Math.floor(self.progress * MENU_ITEMS.length)
        );
        setActiveIndex((prev) => {
          if (prev !== nextIdx) {
            setTransitionState("switching");
            window.setTimeout(() => setTransitionState("idle"), 240);
          }
          return nextIdx;
        });
      },
    });

    return () => {
      trigger.kill();
    };
  }, [perf.isMobile, perf.reducedMotion]);

  const handleSelectFromIndex = (idx: number) => {
    switchToDish(idx);
    if (!perf.isMobile && !perf.reducedMotion && containerRef.current) {
      const top = containerRef.current.offsetTop;
      const height = containerRef.current.offsetHeight - window.innerHeight;
      const targetScroll = top + ((idx + 0.3) / MENU_ITEMS.length) * height;
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
    }
  };

  const skipToMenu = () => {
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };

  const activeItem = MENU_ITEMS[activeIndex];

  return (
    <section
      id="showcase"
      ref={containerRef}
      data-cursor="scroll"
      aria-label="Interactive 12-dish 3D showcase"
      className="relative bg-[#03070D]"
      style={{
        height: perf.isMobile || perf.reducedMotion ? "auto" : "520vh",
      }}
    >
      <div
        className={`${
          perf.isMobile || perf.reducedMotion
            ? "relative min-h-[100svh] py-18 pb-20"
            : "sticky top-0 h-[100svh] pt-24 pb-10"
        } touch-pan-y flex w-full flex-col justify-between overflow-hidden border-y border-[#D4AF37]/15 bg-[radial-gradient(circle_at_center,#061426_0%,#03070D_75%)] px-4 sm:px-8`}
        onTouchStart={(e) => {
          touchStartRef.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
          };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current) return;
          const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
          const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          // Only trigger dish switch for clear horizontal swipes, never vertical scroll
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
            switchToDish(dx < 0 ? activeIndex + 1 : activeIndex - 1);
          }
        }}
      >
        {/* Oversized Background Typography behind the 3D food model */}
        <CinematicTypography word={activeItem.bgWord} />

        {/* Main 3-Column Stage */}
        <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-6 lg:grid-cols-12">
          {/* Left Side: Dish Counter, Title, Price, Buttons */}
          <div className="order-2 lg:order-1 lg:col-span-4">
            <FoodTransition
              item={activeItem}
              index={activeIndex}
              total={MENU_ITEMS.length}
            />
          </div>

          {/* Center: Photorealistic Studio Dish + Toggleable 3D Model */}
          <div
            data-cursor={show3DModel ? "rotate" : "explore"}
            onPointerMove={(e) => {
              if (perf.reducedMotion || show3DModel || !dishCardRef.current) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const x = (e.clientX - rect.left) / rect.width - 0.5;
              const y = (e.clientY - rect.top) / rect.height - 0.5;
              dishCardRef.current.style.transform = `perspective(900px) rotateX(${(-y * 12).toFixed(2)}deg) rotateY(${(x * 14).toFixed(2)}deg)`;
            }}
            onPointerLeave={() => {
              if (dishCardRef.current) {
                dishCardRef.current.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
              }
            }}
            className="order-1 relative flex h-[320px] flex-col items-center justify-center sm:h-[420px] lg:order-2 lg:col-span-6 lg:h-[520px]"
          >
            {show3DModel && perf.webglSupported && inView ? (
              <Canvas
                shadows
                dpr={perf.dpr}
                frameloop="always"
                camera={{ position: [0, 1.35, 3.3], fov: 39 }}
                gl={{
                  antialias: true,
                  powerPreference: "high-performance",
                  toneMapping: THREE.ACESFilmicToneMapping,
                  toneMappingExposure: 1.18,
                }}
              >
                <FoodScene
                  modelKind={activeItem.modelKind}
                  transitionState={transitionState}
                  particleScale={perf.particleScale}
                  reducedMotion={perf.reducedMotion}
                />
              </Canvas>
            ) : (
              <div className="relative flex h-full w-full items-center justify-center">
                {/* Ambient golden & steam WebGL atmosphere on capable desktop GPUs */}
                {perf.webglSupported && !perf.isMobile && !perf.reducedMotion && inView && (
                  <div className="pointer-events-none absolute inset-0">
                    <Canvas
                      dpr={perf.dpr}
                      frameloop="always"
                      camera={{ position: [0, 0.8, 2.8], fov: 38 }}
                      gl={{ antialias: true, alpha: true }}
                    >
                      <SteamParticles
                        count={Math.round(28 * perf.particleScale)}
                        originY={0.15}
                        spread={0.45}
                        size={52}
                      />
                      <GoldenParticles count={18} radius={1.9} speed={0.22} />
                    </Canvas>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeItem.id}
                    ref={dishCardRef}
                    drag={perf.isMobile && !perf.reducedMotion ? "x" : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.22}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -45) switchToDish(activeIndex + 1);
                      else if (info.offset.x > 45) switchToDish(activeIndex - 1);
                    }}
                    initial={{ opacity: 0, scale: 0.9, rotate: -6 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.92, rotate: 6 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="animate-float-slow relative h-60 w-60 overflow-hidden rounded-full border border-[#D4AF37]/50 shadow-[0_28px_70px_rgba(0,0,0,0.9)] transition-transform duration-200 ease-out will-change-transform sm:h-80 sm:w-80 lg:h-[380px] lg:w-[380px]"
                  >
                    <Image
                      src={activeItem.imagePath}
                      alt={activeItem.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 256px, 380px"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            )}

            {/* Toggle Photo vs Interactive 3D Geometry */}
            {perf.webglSupported && (
              <button
                type="button"
                onClick={() => setShow3DModel((v) => !v)}
                className="relative z-20 mt-2 inline-flex items-center gap-1.5 border border-[#D4AF37]/40 bg-[#03070D]/80 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#FFD166] backdrop-blur-sm transition hover:border-[#FFD166]"
              >
                {show3DModel ? (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Studio Photo</span>
                  </>
                ) : (
                  <>
                    <Box className="h-3.5 w-3.5" />
                    <span>360° 3D Geometry</span>
                  </>
                )}
              </button>
            )}

            {/* Mobile Swipe Prev / Next Controls & 12-Dot Indicator */}
            <div className="absolute right-0 bottom-1 left-0 flex items-center justify-between px-1 lg:hidden">
              <button
                type="button"
                aria-label="Previous dish"
                disabled={activeIndex === 0}
                onClick={() => switchToDish(activeIndex - 1)}
                className="flex h-11 w-11 items-center justify-center border border-[#D4AF37]/40 bg-[#080B10]/85 text-[#FFD166] active:scale-95 disabled:opacity-30"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-1.5" aria-label="Dish position indicator">
                {MENU_ITEMS.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-label={`Select ${m.name}`}
                    onClick={() => switchToDish(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeIndex ? "w-5 bg-[#FFD166]" : "w-1.5 bg-[#D4AF37]/35"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Next dish"
                disabled={activeIndex === MENU_ITEMS.length - 1}
                onClick={() => switchToDish(activeIndex + 1)}
                className="flex h-11 w-11 items-center justify-center border border-[#D4AF37]/40 bg-[#080B10]/85 text-[#FFD166] active:scale-95 disabled:opacity-30"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Right Side: Interactive 12-Dish Index */}
          <div className="order-3 lg:col-span-2">
            <ProductNavigator
              items={MENU_ITEMS}
              activeIndex={activeIndex}
              onSelect={handleSelectFromIndex}
              onSkipToMenu={skipToMenu}
            />
          </div>
        </div>

        {/* Bottom Left Scroll Prompt + Mobile Skip */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between pt-4">
          <div className="flex items-center gap-3 text-xs tracking-[0.2em] text-[#B8BDC7]">
            <ArrowDown className="h-4 w-4 animate-bounce text-[#FFD166]" />
            <span className="uppercase">
              {perf.isMobile
                ? "Swipe left or right to discover all 12 dishes"
                : "Scroll to discover the next dish"}
            </span>
          </div>

          <button
            type="button"
            onClick={skipToMenu}
            className="border border-[#D4AF37]/35 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] text-[#FFD166] lg:hidden"
          >
            Skip to Menu
          </button>
        </div>
      </div>
    </section>
  );
}
