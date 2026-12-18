"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import * as THREE from "three";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";
import { LoadingMessages } from "@/components/CinematicLoader/LoadingMessages";
import { WarningIntro } from "@/components/CinematicLoader/WarningIntro";
import { SteamParticles } from "@/scenes/shared/SteamParticles";
import { GoldenParticles } from "@/scenes/shared/GoldenParticles";

interface CinematicLoaderProps {
  onComplete: () => void;
}

function LoaderMiniWokScene({ zoomOut }: { zoomOut: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const chopsticksRef = useRef<THREE.Group>(null);

  const wokGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.001, -0.34),
      new THREE.Vector2(0.42, -0.34),
      new THREE.Vector2(0.68, -0.05),
      new THREE.Vector2(0.84, 0.2),
      new THREE.Vector2(0.79, 0.22),
      new THREE.Vector2(0.63, -0.04),
      new THREE.Vector2(0.38, -0.26),
      new THREE.Vector2(0.001, -0.27),
    ];
    return new THREE.LatheGeometry(pts, 44);
  }, []);

  const noodleStrands = useMemo(() => {
    return Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2;
      const r = 0.14 + (i % 5) * 0.1;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(r * Math.cos(a), 0.02, r * Math.sin(a)),
        new THREE.Vector3(
          r * 0.72 * Math.cos(a + 0.8),
          0.26 + (i % 3) * 0.06,
          r * 0.72 * Math.sin(a + 0.8)
        ),
        new THREE.Vector3(
          r * 0.9 * Math.cos(a + 1.6),
          0.06,
          r * 0.9 * Math.sin(a + 1.6)
        ),
      ]);
      return new THREE.TubeGeometry(curve, 18, 0.014, 6, false);
    });
  }, []);

  const liftedStrands = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const sx = (i - 2.5) * 0.025;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 1.4, 0.18, (i % 2) * 0.03),
        new THREE.Vector3(sx, 0.56, 0.02),
        new THREE.Vector3(sx * 0.4, 0.88, 0),
        new THREE.Vector3(sx * 0.9, 0.68, -0.03),
      ]);
      return new THREE.TubeGeometry(curve, 20, 0.013, 6, false);
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45;
      groupRef.current.position.y = -0.08 + Math.sin(t * 1.5) * 0.035;
      if (zoomOut) {
        groupRef.current.position.z = THREE.MathUtils.lerp(
          groupRef.current.position.z,
          2.1,
          Math.min(1, delta * 5)
        );
        groupRef.current.scale.setScalar(
          THREE.MathUtils.lerp(groupRef.current.scale.x, 1.65, Math.min(1, delta * 4.5))
        );
      }
    }
    if (chopsticksRef.current) {
      chopsticksRef.current.position.y = Math.sin(t * 1.8) * 0.04;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Matte black ceramic wok bowl with royal gold rim */}
      <mesh geometry={wokGeo}>
        <meshPhysicalMaterial
          color="#0D131D"
          roughness={0.28}
          metalness={0.25}
          clearcoat={0.6}
        />
      </mesh>
      <mesh position={[0, 0.21, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.815, 0.012, 12, 48]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.18} />
      </mesh>

      {/* Golden noodles inside bowl */}
      {noodleStrands.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshPhysicalMaterial
            color={idx % 2 === 0 ? "#E4B24A" : "#C98D32"}
            roughness={0.22}
            clearcoat={0.85}
          />
        </mesh>
      ))}

      {/* Lifted noodles & wooden-gold chopsticks */}
      <group ref={chopsticksRef}>
        {liftedStrands.map((geo, idx) => (
          <mesh key={`l-${idx}`} geometry={geo}>
            <meshPhysicalMaterial color="#ECC05A" roughness={0.2} clearcoat={0.9} />
          </mesh>
        ))}
        <group position={[0.35, 1.04, 0.06]} rotation={[0.15, 0.2, -0.58]}>
          <mesh position={[0, 0, 0.035]}>
            <cylinderGeometry args={[0.011, 0.022, 1.35, 12]} />
            <meshStandardMaterial color="#1D140E" roughness={0.35} />
          </mesh>
          <mesh position={[0.03, 0.03, -0.035]} rotation={[0.05, 0, 0.05]}>
            <cylinderGeometry args={[0.011, 0.022, 1.35, 12]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.2} />
          </mesh>
        </group>
      </group>

      <SteamParticles count={30} originY={0.22} spread={0.42} size={50} />
      <GoldenParticles count={28} radius={1.6} speed={0.3} />
    </group>
  );
}

export function CinematicLoader({ onComplete }: CinematicLoaderProps) {
  const perf = useDevicePerformance();
  const [phase, setPhase] = useState<"loading" | "warning" | "done">("loading");
  const [progress, setProgress] = useState(0);
  const [hinglish, setHinglish] = useState(false);
  const [zoomOut, setZoomOut] = useState(false);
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
      const baseline = Math.min(92, (elapsed / 950) * 92);
      const goal = targetRef.current >= 100 ? 100 : Math.max(baseline, targetRef.current);

      setProgress((prev) => {
        const next = prev + Math.max(1, (goal - prev) * 0.22);
        const clamped = goal >= 100 && next > 98.5 ? 100 : Math.min(100, Math.round(next));
        if (clamped >= 100) {
          setZoomOut(true);
          window.setTimeout(() => {
            setPhase((curr) => (curr === "loading" ? "warning" : curr));
          }, 420);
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

  const radius = 108;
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
          exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeInOut" } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#080B10] px-6"
        >
          {/* Ambient radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.16)_0%,rgba(217,56,36,0.06)_45%,transparent_75%)] blur-3xl"
          />

          {/* Top Brand Crest Badge */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-4 flex items-center gap-3"
          >
            <div className="relative h-9 w-9 overflow-hidden rounded-full border border-[#D4AF37]/60">
              <Image
                src="/logo/sonu-emblem.jpg"
                alt="Sonu Chowmin Dukan Logo"
                fill
                priority
                className="object-cover"
                sizes="36px"
              />
            </div>
            <div className="text-left">
              <p className="font-display text-sm font-bold tracking-[0.24em] text-[#FFF5E1]">
                SONU CHOWMIN DUKAN
              </p>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#D4AF37]">
                Desi Taste. Legendary Flavour.
              </p>
            </div>
          </motion.div>

          {/* Circular Golden Progress Ring wrapping Live 3D Wok & Chopsticks */}
          <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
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
                stroke="rgba(212, 175, 55, 0.14)"
                strokeWidth="2"
              />
              <circle
                cx="120"
                cy="120"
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

            {perf.webglSupported ? (
              <div className="h-56 w-56 overflow-hidden rounded-full sm:h-64 sm:w-64">
                <Canvas
                  dpr={perf.dpr}
                  camera={{ position: [0, 0.95, 2.55], fov: 38 }}
                  gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
                >
                  <ambientLight intensity={0.65} />
                  <spotLight position={[2.5, 4, 2.5]} intensity={4} color="#FFD166" />
                  <pointLight position={[-2.5, 1, -2]} intensity={2.2} color="#D93824" />
                  <LoaderMiniWokScene zoomOut={zoomOut} />
                </Canvas>
              </div>
            ) : (
              <div className="relative h-44 w-44 overflow-hidden rounded-full border border-[#D4AF37]/50">
                <Image
                  src="/images/veg-chowmin.jpg"
                  alt="Veg Chowmin"
                  fill
                  className="object-cover"
                  sizes="176px"
                />
              </div>
            )}
          </div>

          {/* Crisp Percentage Readout */}
          <div className="mt-2 flex items-start justify-center tabular-nums select-none">
            <span className="font-display text-6xl leading-none font-light tracking-tight text-[#FFF5E1] sm:text-7xl">
              {progress}
            </span>
            <span className="mt-1 ml-1 font-display text-xl text-[#D4AF37]">%</span>
          </div>

          {/* Dynamic Loading Messages */}
          <div className="mt-3">
            <LoadingMessages progress={progress} hinglish={hinglish} />
          </div>

          {/* Controls */}
          <div className="mt-6 flex items-center gap-3">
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
