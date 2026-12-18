"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import Image from "next/image";
import * as THREE from "three";
import { ArrowDownRight, MapPin, MessageCircle } from "lucide-react";
import { RESTAURANT } from "@/data/restaurant";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";
import { useStoreStatus } from "@/hooks/useStoreStatus";
import { ChowminBowlModel } from "@/scenes/ChowminScene/ChowminBowlModel";
import { StudioEnvironment } from "@/scenes/shared/StudioEnvironment";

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
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerRef.current.y = -(((e.clientY - rect.top) / rect.height - 0.5) * 2);
  };

  const scrollToMenu = () => {
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#03070D] pt-24 pb-20 sm:pb-12"
    >
      {/* Subtle radial spotlight behind bowl */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.16)_0%,rgba(6,20,38,0.45)_45%,transparent_75%)]"
      />

      {/* Oversized Typography behind the 3D food model */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center select-none px-4 text-center"
      >
        <span className="font-display text-[52px] leading-[0.88] font-bold tracking-[0.06em] text-[#FFF5DF]/[0.09] sm:text-[108px] md:text-[138px] lg:text-[168px]">
          SONU
        </span>
        <span className="font-display text-[50px] leading-[0.88] font-bold tracking-[0.06em] text-[#D4AF37]/[0.14] sm:text-[104px] md:text-[134px] lg:text-[164px]">
          CHOWMIN
        </span>
        <span className="font-display text-[52px] leading-[0.88] font-bold tracking-[0.08em] text-[#FFF5DF]/[0.09] sm:text-[108px] md:text-[138px] lg:text-[168px]">
          DUKAN
        </span>
      </div>

      {/* Top Subtle Status & Location Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-5 sm:px-8">
        <div className="inline-flex items-center gap-2.5 border border-[#D4AF37]/30 bg-[#061426]/70 px-3.5 py-1.5 text-xs tracking-wider text-[#FFF5DF]">
          <span
            className={`h-2 w-2 rounded-full ${
              status.isOpen
                ? "animate-pulse bg-[#25D366] shadow-[0_0_8px_#25D366]"
                : "bg-[#FF8214]"
            }`}
          />
          <span>{status.label}</span>
        </div>

        <div className="inline-flex items-center gap-2 text-xs tracking-wider text-[#B8BDC7]">
          <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
          <span>Digwadih 10 No., Dhanbad • {RESTAURANT.hoursDisplay}</span>
        </div>
      </div>

      {/* Center 3D Chowmin Bowl Stage */}
      <div
        data-cursor="rotate"
        className="relative z-10 mx-auto my-auto flex h-[360px] w-full max-w-4xl items-center justify-center sm:h-[460px] lg:h-[520px]"
      >
        {perf.webglSupported ? (
          <Canvas
            shadows
            dpr={perf.dpr}
            frameloop={inView ? "always" : "demand"}
            camera={{ position: [0, 1.55, 3.35], fov: 40 }}
            gl={{ antialias: true, powerPreference: "high-performance" }}
          >
            <StudioEnvironment />
            <ambientLight intensity={0.45} />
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
                particleCount={Math.round(48 * perf.particleScale)}
                reducedMotion={perf.reducedMotion}
              />
            </group>

            <ContactShadows
              position={[0, -0.62, 0]}
              opacity={0.65}
              scale={5}
              blur={2.4}
              far={2.5}
              color="#000000"
            />
          </Canvas>
        ) : (
          <div className="relative h-72 w-72 overflow-hidden rounded-full border border-[#D4AF37]/40 shadow-[0_24px_70px_rgba(0,0,0,0.85)] sm:h-96 sm:w-96">
            <Image
              src="/images/veg-chowmin.jpg"
              alt="Sonu Chowmin Dukan Signature Veg Chowmin"
              fill
              priority
              className="object-cover"
              sizes="384px"
            />
          </div>
        )}
      </div>

      {/* Bottom Hero Typography & CTAs */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-end">
        <div className="max-w-xl">
          <p className="font-script text-2xl text-[#FFD166] sm:text-3xl">
            {RESTAURANT.tagline}
          </p>
          <h1 className="mt-1 font-display text-[42px] leading-[1.02] font-bold tracking-tight text-[#FFF5DF] sm:text-[62px] lg:text-[74px]">
            Fresh from the <span className="gold-shimmer italic">Wok.</span>
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#B8BDC7] sm:text-lg">
            {RESTAURANT.heroSupporting}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={scrollToMenu}
            className="inline-flex items-center gap-2.5 border border-[#D4AF37] bg-[#D4AF37] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[#03070D] transition hover:bg-[#FFD166] focus-visible:outline-2 focus-visible:outline-[#FFD166]"
          >
            <span>Explore Menu</span>
            <ArrowDownRight className="h-4 w-4" />
          </button>

          <a
            href={RESTAURANT.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 border border-[#25D366]/70 bg-[#061426]/85 px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[#FFF5DF] transition hover:border-[#25D366] hover:bg-[#25D366]/15 focus-visible:outline-2 focus-visible:outline-[#25D366]"
          >
            <MessageCircle className="h-4 w-4 text-[#25D366]" />
            <span>Order on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}
