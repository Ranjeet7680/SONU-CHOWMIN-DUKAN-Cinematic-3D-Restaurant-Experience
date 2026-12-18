"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AnimatePresence, motion } from "framer-motion";
import * as THREE from "three";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";
import { SteamParticles } from "@/scenes/shared/SteamParticles";
import { GoldenParticles } from "@/scenes/shared/GoldenParticles";
import { LoadingMessages } from "@/components/CinematicLoader/LoadingMessages";
import { WarningIntro } from "@/components/CinematicLoader/WarningIntro";

interface CinematicLoaderProps {
  onComplete: () => void;
}

function GoldenMiniBowl({ zoomOut }: { zoomOut: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  const bowlGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.001, -0.3),
      new THREE.Vector2(0.36, -0.3),
      new THREE.Vector2(0.55, -0.05),
      new THREE.Vector2(0.68, 0.18),
      new THREE.Vector2(0.64, 0.2),
      new THREE.Vector2(0.5, -0.04),
      new THREE.Vector2(0.32, -0.22),
      new THREE.Vector2(0.001, -0.23),
    ];
    return new THREE.LatheGeometry(pts, 36);
  }, []);

  const noodleStrands = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const r = 0.15 + (i % 4) * 0.09;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(r * Math.cos(a), 0.02, r * Math.sin(a)),
        new THREE.Vector3(
          r * 0.7 * Math.cos(a + 0.9),
          0.26 + (i % 3) * 0.06,
          r * 0.7 * Math.sin(a + 0.9)
        ),
        new THREE.Vector3(
          r * 0.9 * Math.cos(a + 1.8),
          0.08,
          r * 0.9 * Math.sin(a + 1.8)
        ),
      ]);
      return new THREE.TubeGeometry(curve, 16, 0.015, 6, false);
    });
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.55;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.04;
    if (zoomOut) {
      groupRef.current.position.z = THREE.MathUtils.lerp(
        groupRef.current.position.z,
        2.6,
        Math.min(1, delta * 4.5)
      );
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, 1.8, Math.min(1, delta * 4))
      );
    }
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={bowlGeo}>
        <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
      </mesh>
      {noodleStrands.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial color="#FFD166" metalness={0.65} roughness={0.28} />
        </mesh>
      ))}
      <SteamParticles count={28} originY={0.22} spread={0.35} size={46} />
      <GoldenParticles count={26} radius={1.6} />
    </group>
  );
}

export function CinematicLoader({ onComplete }: CinematicLoaderProps) {
  const perf = useDevicePerformance();
  const [phase, setPhase] = useState<"loading" | "warning" | "done">("loading");
  const [progress, setProgress] = useState(0);
  const [hinglish, setHinglish] = useState(false);
  const [zoomThroughSteam, setZoomThroughSteam] = useState(false);
  const targetRef = useRef(0);

  useEffect(() => {
    if (perf.reducedMotion) {
      setPhase("done");
      onComplete();
      return;
    }

    // Track real hero texture + font loading via Three.js LoadingManager (never downloading all .glb models upfront)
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

    // Smooth non-blocking visual counter synced to real LoadingManager completion
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      // Ensure smooth progression toward real target without artificial stalling
      const baseline = Math.min(92, (elapsed / 950) * 92);
      const goal = targetRef.current >= 100 ? 100 : Math.max(baseline, targetRef.current);

      setProgress((prev) => {
        const next = prev + Math.max(1, (goal - prev) * 0.22);
        const clamped = goal >= 100 && next > 98.5 ? 100 : Math.min(100, Math.round(next));

        if (clamped >= 100) {
          setZoomThroughSteam(true);
          window.setTimeout(() => {
            setPhase((curr) => (curr === "loading" ? "warning" : curr));
          }, 420);
          return 100;
        }
        return clamped;
      });

      if (elapsed < 4500) {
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
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#050608] px-6"
        >
          {/* Ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[380px] w-[380px] rounded-full bg-[#D4AF37]/10 blur-[120px]"
          />

          {/* Centered Small 3D Golden Chowmin Bowl */}
          <div className="relative h-52 w-52 sm:h-64 sm:w-64">
            {perf.webglSupported ? (
              <Canvas
                dpr={perf.dpr}
                camera={{ position: [0, 0.9, 2.55], fov: 38 }}
                gl={{ antialias: true, powerPreference: "high-performance" }}
              >
                <ambientLight intensity={0.65} />
                <pointLight position={[2, 3, 2]} intensity={3.4} color="#FFD166" />
                <pointLight position={[-2, 1, -2]} intensity={2} color="#FF8214" />
                <GoldenMiniBowl zoomOut={zoomThroughSteam} />
              </Canvas>
            ) : (
              <div className="mx-auto mt-8 h-36 w-36 rounded-full border-2 border-[#D4AF37] bg-[#061426]" />
            )}
          </div>

          {/* Large Cormorant Garamond Percentage Counter (100px desktop / 72px mobile) */}
          <div className="relative mt-1 flex items-start justify-center select-none">
            <span className="font-serif text-[72px] leading-none font-light tracking-tight text-[#FFF5E1] sm:text-[100px]">
              {progress}
            </span>
            <span className="mt-2 ml-1 font-serif text-2xl font-normal text-[#D4AF37] sm:text-3xl">
              %
            </span>
          </div>

          {/* Thin Horizontal Golden Progress Bar */}
          <div className="mt-5 h-[1.5px] w-64 overflow-hidden bg-[#FFF5E1]/15 sm:w-80">
            <div
              className={`h-full bg-[#D4AF37] transition-all duration-150 ${
                zoomThroughSteam ? "scale-x-150 opacity-0" : ""
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Dynamic Progress Messages */}
          <div className="mt-5">
            <LoadingMessages progress={progress} hinglish={hinglish} />
          </div>

          {/* Language Toggle & Skip */}
          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setHinglish((v) => !v)}
              className="border border-[#D4AF37]/30 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.2em] text-[#B8BDC7] transition hover:border-[#FFD166] hover:text-[#FFD166]"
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
