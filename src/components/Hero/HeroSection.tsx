"use client";

import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { motion } from "framer-motion";
import Image from "next/image";
import * as THREE from "three";
import { ArrowDown, ArrowDownRight, Box, MapPin, ShoppingBag, Sparkles } from "lucide-react";
import { RESTAURANT } from "@/data/restaurant";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";
import { useInViewport } from "@/hooks/useInViewport";
import { useStoreStatus } from "@/hooks/useStoreStatus";
import { useCartStore } from "@/store/cartStore";
import { calculateCartCount } from "@/utils/pricing";
import { ChowminBowlModel } from "@/scenes/ChowminScene/ChowminBowlModel";
import { StudioEnvironment } from "@/scenes/shared/StudioEnvironment";
import { SteamParticles } from "@/scenes/shared/SteamParticles";
import { GoldenParticles } from "@/scenes/shared/GoldenParticles";

function ParallaxCameraRig({
  pointer,
  reducedMotion,
}: {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}) {
  useFrame(({ camera }) => {
    if (reducedMotion) return;
    const targetX = pointer.current.x * 0.45;
    const targetY = 1.55 + pointer.current.y * 0.25;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.06);
    camera.lookAt(0, 0.25, 0);
  });
  return null;
}

const HEADLINE_LINE_1 = "Fresh from the Wok.";
const HEADLINE_LINE_2 = "Straight to Your Heart.";
const HERO_DESC_WORDS =
  "Experience the irresistible taste of freshly prepared chowmein, spicy chicken chilli and authentic street-style flavours in the heart of Digwadih.".split(
    " "
  );

export function HeroSection({ enableWebGL = true }: { enableWebGL?: boolean }) {
  const perf = useDevicePerformance();
  const status = useStoreStatus();
  const cartItems = useCartStore((s) => s.items);
  const openCheckout = useCartStore((s) => s.openCheckout);
  const cartCount = calculateCartCount(cartItems);

  const sectionRef = useRef<HTMLElement>(null);
  const bgParallaxRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const inView = useInViewport(sectionRef, "250px 0px");
  const [interactive3D, setInteractive3D] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = -(((e.clientY - rect.top) / rect.height - 0.5) * 2);
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;
    if (!perf.reducedMotion && bgParallaxRef.current) {
      bgParallaxRef.current.style.transform = `scale(1.03) translate3d(${(nx * 12).toFixed(1)}px, ${(-ny * 8).toFixed(1)}px, 0)`;
    }
  };

  const scrollToMenu = () => {
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleOrderNow = () => {
    if (cartCount > 0) {
      openCheckout();
    } else {
      scrollToMenu();
    }
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      style={{ backgroundColor: "#080B10" }}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#080B10] pt-18 pb-20 sm:pt-22 sm:pb-8"
    >
      {/* Photorealistic Kitchen Hero Centerpiece (default) */}
      {!interactive3D && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden bg-[#080B10]"
        >
          <div
            ref={bgParallaxRef}
            className="relative h-full w-full transition-transform duration-200 ease-out will-change-transform"
            style={{ transform: "scale(1.03)" }}
          >
            <Image
              src="/images/hero-chowmin-scene.jpg"
              alt="Steaming Indian street-style chowmin bowl with wooden chopsticks"
              fill
              priority
              className="object-cover object-[center_32%] opacity-90 sm:object-center sm:opacity-95"
              sizes="100vw"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#080B10]/90 via-[#080B10]/20 to-[#080B10]" />
          <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#080B10] via-[#080B10]/78 to-transparent sm:h-[48%]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_36%,#080B10_92%)]" />
        </motion.div>
      )}

      {/* Volumetric Rising Steam + Golden Embers Overlay (or Interactive 3D Bowl) */}
      {perf.webglSupported && inView && enableWebGL && (
        <div
          data-cursor={interactive3D ? "rotate" : undefined}
          className={`${
            interactive3D
              ? "relative z-10 mx-auto my-auto h-[340px] w-full max-w-4xl sm:h-[440px]"
              : "pointer-events-none absolute inset-0 z-[5]"
          }`}
        >
          <Canvas
            shadows={interactive3D}
            dpr={perf.dpr}
            frameloop="always"
            camera={{ position: [0, 1.55, 3.35], fov: 40 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          >
            {interactive3D ? (
              <>
                <StudioEnvironment />
                <ambientLight intensity={0.48} />
                <spotLight
                  position={[3.5, 5, 3.5]}
                  angle={0.45}
                  penumbra={0.7}
                  intensity={4.2}
                  color="#FFD166"
                  castShadow
                />
                <pointLight position={[-3, 2, -2]} intensity={2.2} color="#D93824" />
                <ParallaxCameraRig
                  pointer={pointerRef}
                  reducedMotion={perf.reducedMotion}
                />
                <group position={[0, -0.15, 0]} scale={perf.isMobile ? 0.85 : 1}>
                  <ChowminBowlModel
                    withChopsticks
                    particleCount={Math.round(44 * perf.particleScale)}
                    reducedMotion={perf.reducedMotion}
                  />
                </group>
                <ContactShadows
                  position={[0, -0.62, 0]}
                  opacity={0.65}
                  scale={5}
                  blur={2.4}
                  far={2.5}
                />
              </>
            ) : (
              <>
                <SteamParticles
                  count={Math.round(36 * perf.particleScale)}
                  originY={0.18}
                  spread={0.62}
                  size={68}
                />
                <GoldenParticles
                  count={Math.round(28 * perf.particleScale)}
                  radius={2.4}
                  speed={0.18}
                />
              </>
            )}
          </Canvas>
        </div>
      )}

      {/* Top Subtle Status, 3D Mode Toggle & Location Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-8">
        <div className="inline-flex shrink-0 items-center gap-2 border border-[#D4AF37]/30 bg-[#080B10]/80 px-2.5 py-1.5 text-[11px] tracking-wider text-[#FFF5E1] backdrop-blur-sm sm:gap-2.5 sm:px-3.5 sm:text-xs">
          <span
            className={`h-2 w-2 rounded-full ${
              status.isOpen
                ? "animate-pulse bg-[#25D366] shadow-[0_0_8px_#25D366]"
                : "bg-[#D93824]"
            }`}
          />
          <span>{status.label}</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {perf.webglSupported && (
            <button
              type="button"
              onClick={() => setInteractive3D((v) => !v)}
              className="inline-flex shrink-0 items-center gap-1.5 border border-[#D4AF37]/40 bg-[#080B10]/80 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#FFD166] backdrop-blur-sm transition hover:border-[#FFD166] sm:px-3 sm:text-[11px]"
            >
              {interactive3D ? (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Studio Photo</span>
                </>
              ) : (
                <>
                  <Box className="h-3.5 w-3.5" />
                  <span>3D Bowl Mode</span>
                </>
              )}
            </button>
          )}

          <div className="hidden items-center gap-2 text-xs tracking-wider text-[#A5A5A5] sm:inline-flex">
            <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>Digwadih 10 No., Dhanbad • {RESTAURANT.hoursDisplay}</span>
          </div>
        </div>
      </div>

      {!interactive3D && <div className="min-h-[180px] flex-1 sm:min-h-[250px]" />}

      {/* Bottom Hero Typography & CTAs */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-4 px-5 sm:gap-5 sm:px-8 lg:flex-row lg:items-end lg:pr-28">
        <div className="max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#D4AF37] sm:text-[11px] sm:tracking-[0.32em]"
          >
            DESI TASTE. LEGENDARY FLAVOUR.
          </motion.p>

          <h1 className="mt-1.5 font-display text-[30px] leading-[1.05] font-bold tracking-tight text-[#FFF5E1] sm:mt-2 sm:text-[52px] lg:text-[64px]">
            <span className="block">
              {Array.from(HEADLINE_LINE_1).map((ch, idx) => (
                <motion.span
                  key={`h1-${idx}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: 0.25 + idx * 0.015 }}
                  className="inline-block whitespace-pre"
                >
                  {ch}
                </motion.span>
              ))}
            </span>
            <span className="mt-0.5 block">
              {Array.from(HEADLINE_LINE_2).map((ch, idx) => (
                <motion.span
                  key={`h2-${idx}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: 0.55 + idx * 0.015 }}
                  className="gold-shimmer inline-block whitespace-pre italic"
                >
                  {ch}
                </motion.span>
              ))}
            </span>
          </h1>

          {/* Word-by-word description */}
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A5A5A5] sm:text-base">
            {HERO_DESC_WORDS.map((word, idx) => (
              <motion.span
                key={`w-${idx}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.75 + idx * 0.025 }}
                className="mr-1.5 inline-block"
              >
                {word}
              </motion.span>
            ))}
          </p>

          <p className="mt-2.5 text-xs font-medium tracking-[0.18em] text-[#D4AF37]/90 uppercase">
            Freshly Prepared • Bold Flavours • Affordable Prices
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.95 }}
          className="flex w-full flex-col items-start gap-3 sm:w-auto lg:items-end"
        >
          <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-3.5">
            <button
              type="button"
              data-cursor="order"
              onClick={scrollToMenu}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#D4AF37] bg-[#D4AF37] px-4 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#080B10] transition active:scale-[0.98] hover:scale-[1.03] hover:bg-[#FFD166] sm:px-6 sm:text-xs sm:tracking-[0.2em]"
            >
              <span>Explore Menu</span>
              <ArrowDownRight className="h-4 w-4 shrink-0" />
            </button>

            <button
              type="button"
              data-cursor="order"
              onClick={handleOrderNow}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#D93824] bg-[#D93824] px-4 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FFF5E1] transition active:scale-[0.98] hover:scale-[1.03] hover:brightness-110 sm:px-6 sm:text-xs sm:tracking-[0.2em]"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span>Order Now</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              document.getElementById("showcase")?.scrollIntoView({ behavior: "smooth" })
            }
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#A5A5A5] transition hover:text-[#FFD166]"
          >
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#D4AF37]" />
            <span>Scroll to Discover the Flavour</span>
          </button>
        </motion.div>
      </div>
    </section>
  );
}
