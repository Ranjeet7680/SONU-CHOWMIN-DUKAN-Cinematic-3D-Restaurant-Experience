"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import Image from "next/image";
import * as THREE from "three";
import { ArrowDownRight, Box, MapPin, MessageCircle, Sparkles } from "lucide-react";
import { RESTAURANT } from "@/data/restaurant";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";
import { useStoreStatus } from "@/hooks/useStoreStatus";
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

export function HeroSection() {
  const perf = useDevicePerformance();
  const status = useStoreStatus();
  const sectionRef = useRef<HTMLElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const [inView, setInView] = useState(true);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [interactive3D, setInteractive3D] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = -(((e.clientY - rect.top) / rect.height - 0.5) * 2);
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;
    if (!perf.reducedMotion) {
      setParallax({ x: nx * 12, y: -ny * 8 });
    }
  };

  const scrollToMenu = () => {
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#03070D] pt-20 pb-16 sm:pt-22 sm:pb-8"
    >
      {/* Photorealistic Kitchen Hero Centerpiece (default) */}
      {!interactive3D && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <div
            className="relative h-full w-full transition-transform duration-200 ease-out"
            style={{
              transform: `scale(1.03) translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
            }}
          >
            <Image
              src="/images/hero-chowmin-scene.jpg"
              alt="Steaming Indian street-style chowmin bowl with chopsticks"
              fill
              priority
              className="object-cover object-center opacity-95"
              sizes="100vw"
            />
          </div>
          {/* Soft top & bottom gradient vignettes for crisp typography legibility */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#03070D]/80 via-transparent to-[#03070D]/95" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,#03070D_92%)]" />
        </div>
      )}

      {/* Volumetric Rising Steam + Golden Embers Overlay (or Interactive 3D Bowl) */}
      {perf.webglSupported && (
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
            frameloop={inView ? "always" : "demand"}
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
                <pointLight position={[-3, 2, -2]} intensity={2.2} color="#FF8214" />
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

      {/* Top Subtle Status, Mode Toggle & Location Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-5 sm:px-8">
        <div className="inline-flex items-center gap-2.5 border border-[#D4AF37]/30 bg-[#03070D]/75 px-3.5 py-1.5 text-xs tracking-wider text-[#FFF5DF] backdrop-blur-sm">
          <span
            className={`h-2 w-2 rounded-full ${
              status.isOpen
                ? "animate-pulse bg-[#25D366] shadow-[0_0_8px_#25D366]"
                : "bg-[#FF8214]"
            }`}
          />
          <span>{status.label}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {perf.webglSupported && (
            <button
              type="button"
              onClick={() => setInteractive3D((v) => !v)}
              className="inline-flex items-center gap-1.5 border border-[#D4AF37]/40 bg-[#03070D]/75 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#FFD166] backdrop-blur-sm transition hover:border-[#FFD166]"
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

          <div className="inline-flex items-center gap-2 text-xs tracking-wider text-[#B8BDC7]">
            <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>Digwadih 10 No., Dhanbad • {RESTAURANT.hoursDisplay}</span>
          </div>
        </div>
      </div>

      {/* Spacer when photorealistic backdrop is active so the bowl stays unobstructed */}
      {!interactive3D && <div className="min-h-[220px] flex-1 sm:min-h-[290px]" />}

      {/* Bottom Hero Typography & CTAs (padded clear of floating AI orb) */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-5 px-5 sm:px-8 lg:flex-row lg:items-end lg:pr-28">
        <div className="max-w-xl">
          <p className="font-script text-2xl text-[#FFD166] sm:text-3xl">
            {RESTAURANT.tagline}
          </p>
          <h1 className="mt-1 font-display text-[38px] leading-[1.02] font-bold tracking-tight text-[#FFF5DF] sm:text-[56px] lg:text-[68px]">
            Fresh from the <span className="gold-shimmer italic">Wok.</span>
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#B8BDC7] sm:text-base">
            {RESTAURANT.heroSupporting}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            data-cursor="order"
            onClick={scrollToMenu}
            className="inline-flex items-center gap-2.5 border border-[#D4AF37] bg-[#D4AF37] px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#03070D] transition hover:bg-[#FFD166]"
          >
            <span>Explore Menu</span>
            <ArrowDownRight className="h-4 w-4" />
          </button>

          <a
            href={RESTAURANT.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="order"
            className="inline-flex items-center gap-2.5 border border-[#25D366]/70 bg-[#061426]/85 px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#FFF5DF] transition hover:border-[#25D366] hover:bg-[#25D366]/15"
          >
            <MessageCircle className="h-4 w-4 text-[#25D366]" />
            <span>Order on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}
