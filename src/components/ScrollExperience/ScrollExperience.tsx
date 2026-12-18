"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";
import { StudioEnvironment } from "@/scenes/shared/StudioEnvironment";
import { ChowminBowlModel } from "@/scenes/ChowminScene/ChowminBowlModel";
import { FloatingIngredients } from "@/scenes/IngredientScene/FloatingIngredients";
import { SauceSplashMesh } from "@/scenes/SauceScene/SauceSplashMesh";
import { WokTossMesh } from "@/scenes/WokScene/WokTossMesh";
import { EggRollAssembly } from "@/scenes/RollScene/EggRollAssembly";

gsap.registerPlugin(ScrollTrigger);

interface SceneChapter {
  index: string;
  label: string;
  title: string;
  accent?: string;
  subtitle: string;
}

const CHAPTERS: SceneChapter[] = [
  {
    index: "01",
    label: "SCENE 01 — THE BOWL",
    title: "Every craving",
    accent: "has a beginning.",
    subtitle:
      "Steaming thin noodles tossed in dark soy, toasted sesame oil, and crisp market greens.",
  },
  {
    index: "02",
    label: "SCENE 02 — THE INGREDIENTS",
    title: "Simple ingredients.",
    accent: "Big flavours.",
    subtitle:
      "Carrots, capsicum, shredded cabbage, spring onions, and fiery wok aromatics suspended in motion.",
  },
  {
    index: "03",
    label: "SCENE 03 — THE SAUCE SPLASH",
    title: "Heat.",
    accent: "Flavour. Magic.",
    subtitle:
      "Glossy red chilli-garlic glaze colliding with golden cooking oil in slow motion.",
  },
  {
    index: "04",
    label: "SCENE 04 — THE WOK",
    title: "Straight from",
    accent: "the Wok.",
    subtitle:
      "Blistering iron heat, dancing flames, and the signature smoky toss of Digwadih.",
  },
  {
    index: "05",
    label: "SCENE 05 — THE ROLL",
    title: "Wrapped in",
    accent: "Flavour.",
    subtitle:
      "Flaky golden paratha layered with fluffy omelette, sliced onions, and spiced fillings.",
  },
  {
    index: "06",
    label: "SCENE 06 — THE MENU",
    title: "Ready to",
    accent: "Order Fresh.",
    subtitle:
      "Twelve signature dishes crafted fresh every evening from 4:00 PM to 10:00 PM.",
  },
];

function PersistentStoryStage({
  progressRef,
  reducedMotion,
  particleScale,
}: {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  particleScale: number;
}) {
  const bowlRef = useRef<THREE.Group>(null);
  const ingRef = useRef<THREE.Group>(null);
  const sauceRef = useRef<THREE.Group>(null);
  const wokRef = useRef<THREE.Group>(null);
  const rollRef = useRef<THREE.Group>(null);
  const [rollAssembly, setRollAssembly] = useState(0);
  const [ingSpread, setIngSpread] = useState(1);

  useFrame(({ camera }) => {
    const p = progressRef.current; // 0 to 1 across 6 scenes

    // Smooth camera choreography across scroll
    const camZ =
      p < 0.18
        ? THREE.MathUtils.lerp(3.9, 2.5, p / 0.18)
        : p < 0.82
        ? 3.1
        : THREE.MathUtils.lerp(3.1, 4.3, (p - 0.82) / 0.18);
    const camY =
      p < 0.18 ? THREE.MathUtils.lerp(1.5, 1.05, p / 0.18) : 1.15;

    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, 0.08);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camY, 0.08);
    camera.lookAt(0, 0.1, 0);

    // Scene weights (0..1)
    const wBowl = Math.max(0, 1 - Math.abs(p - 0.08) / 0.16);
    const wIng = Math.max(0, 1 - Math.abs(p - 0.27) / 0.16);
    const wSauce = Math.max(0, 1 - Math.abs(p - 0.45) / 0.16);
    const wWok = Math.max(0, 1 - Math.abs(p - 0.63) / 0.16);
    const wRoll = Math.max(0, 1 - Math.abs(p - 0.84) / 0.22);

    if (bowlRef.current) {
      bowlRef.current.visible = wBowl > 0.02;
      bowlRef.current.scale.setScalar(0.55 + wBowl * 0.45);
      bowlRef.current.rotation.y = p * Math.PI * 3;
    }
    if (ingRef.current) {
      ingRef.current.visible = wIng > 0.02;
      ingRef.current.scale.setScalar(0.5 + wIng * 0.5);
      const targetSpread = 0.65 + (1 - Math.abs(p - 0.27) / 0.16) * 0.6;
      if (Math.abs(targetSpread - ingSpread) > 0.04) {
        setIngSpread(targetSpread);
      }
    }
    if (sauceRef.current) {
      sauceRef.current.visible = wSauce > 0.02;
      sauceRef.current.scale.setScalar(0.55 + wSauce * 0.55);
    }
    if (wokRef.current) {
      wokRef.current.visible = wWok > 0.02;
      wokRef.current.scale.setScalar(0.5 + wWok * 0.42);
    }
    if (rollRef.current) {
      rollRef.current.visible = wRoll > 0.02 || p > 0.72;
      const slideRight = p > 0.86 ? ((p - 0.86) / 0.14) * 1.45 : 0;
      rollRef.current.position.x = slideRight;
      rollRef.current.scale.setScalar(Math.max(0.45, wRoll * 0.95));
      const asm = THREE.MathUtils.clamp((p - 0.74) / 0.16, 0, 1);
      if (Math.abs(asm - rollAssembly) > 0.04) {
        setRollAssembly(asm);
      }
    }
  });

  return (
    <>
      <StudioEnvironment />
      <ambientLight intensity={0.45} />
      <spotLight position={[4, 5, 4]} intensity={3.8} color="#FFD166" castShadow />
      <pointLight position={[-3.5, 2, -2]} intensity={2.4} color="#FF8214" />

      <group ref={bowlRef}>
        <ChowminBowlModel
          withChopsticks={false}
          particleCount={Math.round(34 * particleScale)}
          reducedMotion={reducedMotion}
          autoRotateSpeed={0.35}
        />
      </group>

      <group ref={ingRef} visible={false}>
        <FloatingIngredients spread={ingSpread} reducedMotion={reducedMotion} />
      </group>

      <group ref={sauceRef} visible={false}>
        <SauceSplashMesh reducedMotion={reducedMotion} />
      </group>

      <group ref={wokRef} visible={false}>
        <WokTossMesh
          reducedMotion={reducedMotion}
          particleCount={Math.round(30 * particleScale)}
        />
      </group>

      <group ref={rollRef} visible={false}>
        <EggRollAssembly
          assemblyProgress={rollAssembly}
          reducedMotion={reducedMotion}
        />
      </group>

      <ContactShadows
        position={[0, -0.75, 0]}
        opacity={0.55}
        scale={5.5}
        blur={2.5}
        far={2.5}
      />
    </>
  );
}

export function ScrollExperience() {
  const perf = useDevicePerformance();
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    io.observe(el);

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.6,
      onUpdate: (self) => {
        progressRef.current = self.progress;
        const idx = Math.min(
          CHAPTERS.length - 1,
          Math.floor(self.progress * CHAPTERS.length)
        );
        setActiveIndex(idx);
      },
    });

    return () => {
      io.disconnect();
      trigger.kill();
    };
  }, []);

  const activeChapter = CHAPTERS[activeIndex];

  return (
    <section
      id="experience"
      ref={containerRef}
      aria-label="Cinematic culinary scroll story"
      className="relative bg-[#03070D]"
      style={{ height: perf.reducedMotion ? "auto" : "420vh" }}
    >
      {/* Sticky Persistent Canvas + Editorial Overlay */}
      <div
        className={`${
          perf.reducedMotion ? "relative py-20" : "sticky top-0 h-[100svh]"
        } flex w-full items-center overflow-hidden border-y border-[#D4AF37]/15 bg-[radial-gradient(ellipse_at_center,#061426_0%,#03070D_75%)]`}
      >
        {/* 3D Canvas Layer */}
        {perf.webglSupported && !perf.reducedMotion && (
          <div className="pointer-events-none absolute inset-0">
            <Canvas
              shadows
              dpr={perf.dpr}
              frameloop={inView ? "always" : "demand"}
              camera={{ position: [0, 1.4, 3.6], fov: 40 }}
              gl={{ antialias: true, powerPreference: "high-performance" }}
            >
              <PersistentStoryStage
                progressRef={progressRef}
                reducedMotion={perf.reducedMotion}
                particleScale={perf.particleScale}
              />
            </Canvas>
          </div>
        )}

        {/* Editorial Typography & Progress Overlay */}
        <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-between px-5 py-20 sm:px-8">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.28em] text-[#D4AF37]">
              {activeChapter.label}
            </span>
            <span className="font-mono text-xs text-[#B8BDC7]">
              {activeChapter.index} / 06
            </span>
          </div>

          {perf.reducedMotion ? (
            <div className="my-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {CHAPTERS.map((ch) => (
                <div
                  key={ch.index}
                  className="border border-[#D4AF37]/25 bg-[#061426]/80 p-6"
                >
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4AF37]">
                    {ch.label}
                  </p>
                  <h2 className="mt-2 font-display text-3xl text-[#FFF5DF]">
                    {ch.title}{" "}
                    <span className="font-serif italic text-[#FFD166]">
                      {ch.accent}
                    </span>
                  </h2>
                  <p className="mt-2 text-sm text-[#B8BDC7]">{ch.subtitle}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="max-w-2xl">
              <h2 className="font-display text-[44px] leading-[0.98] font-bold text-[#FFF5DF] sm:text-[72px] lg:text-[92px]">
                <span className="block">{activeChapter.title}</span>
                {activeChapter.accent && (
                  <span className="mt-1 block font-serif font-normal italic text-[#FFD166]">
                    {activeChapter.accent}
                  </span>
                )}
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[#B8BDC7] sm:text-lg">
                {activeChapter.subtitle}
              </p>
            </div>
          )}

          {/* Scene Stepper Dots */}
          <div className="flex flex-wrap items-center gap-3">
            {CHAPTERS.map((ch, idx) => (
              <div key={ch.index} className="flex items-center gap-2">
                <span
                  className={`h-[2px] transition-all duration-300 ${
                    idx === activeIndex
                      ? "w-10 bg-[#FFD166]"
                      : idx < activeIndex
                      ? "w-5 bg-[#D4AF37]/70"
                      : "w-4 bg-[#FFF5DF]/20"
                  }`}
                />
                <span
                  className={`hidden text-[10px] tracking-widest sm:inline ${
                    idx === activeIndex ? "text-[#FFD166]" : "text-[#B8BDC7]/50"
                  }`}
                >
                  {ch.index}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
