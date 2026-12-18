"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";
import { SauceSplashMesh } from "@/scenes/SauceScene/SauceSplashMesh";
import { GoldenParticles } from "@/scenes/shared/GoldenParticles";

gsap.registerPlugin(ScrollTrigger);

function ScrollSyncedSplash({
  progressRef,
  reducedMotion,
}: {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const redStreamRef = useRef<THREE.Mesh>(null);
  const oilStreamRef = useRef<THREE.Mesh>(null);
  const splashCoreRef = useRef<THREE.Group>(null);

  useFrame(({ camera }) => {
    const p = progressRef.current; // 0..1
    const collision = THREE.MathUtils.clamp((p - 0.18) / 0.55, 0, 1);

    if (redStreamRef.current) {
      redStreamRef.current.position.y = THREE.MathUtils.lerp(2.6, 0.15, Math.min(1, p * 2.2));
      redStreamRef.current.scale.y = 0.6 + (1 - collision) * 0.7;
    }
    if (oilStreamRef.current) {
      oilStreamRef.current.position.y = THREE.MathUtils.lerp(-2.5, -0.1, Math.min(1, p * 2.2));
      oilStreamRef.current.scale.y = 0.6 + (1 - collision) * 0.7;
    }
    if (splashCoreRef.current) {
      splashCoreRef.current.scale.setScalar(0.35 + collision * 0.95);
      splashCoreRef.current.rotation.z = p * Math.PI * 0.6;
    }
    camera.position.z = THREE.MathUtils.lerp(3.6, 2.75, collision);
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <spotLight position={[3, 4, 4]} intensity={4.5} color="#FFD166" />
      <pointLight position={[-3, -2, 2]} intensity={3} color="#FF8214" />

      {/* Top falling red chilli sauce stream */}
      <mesh ref={redStreamRef} position={[0.1, 2.4, 0]} rotation={[0, 0, -0.18]}>
        <cylinderGeometry args={[0.075, 0.12, 2.4, 20]} />
        <meshPhysicalMaterial
          color="#A6120B"
          roughness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.04}
        />
      </mesh>

      {/* Opposite golden cooking oil stream */}
      <mesh ref={oilStreamRef} position={[-0.1, -2.3, 0]} rotation={[0, 0, -0.18]}>
        <cylinderGeometry args={[0.1, 0.065, 2.4, 20]} />
        <meshPhysicalMaterial
          color="#E6A100"
          roughness={0.04}
          transmission={0.4}
          clearcoat={1}
        />
      </mesh>

      {/* Colliding Slow-Motion Sauce Splash Core */}
      <group ref={splashCoreRef}>
        <SauceSplashMesh reducedMotion={reducedMotion} />
      </group>

      <GoldenParticles count={36} radius={2.6} />
    </>
  );
}

export function SauceSplash() {
  const perf = useDevicePerformance();
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    io.observe(el);

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      scrub: 0.5,
      onUpdate: (self) => {
        progressRef.current = self.progress;
      },
    });

    return () => {
      io.disconnect();
      trigger.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Sauce splash transition"
      className="relative flex min-h-[115svh] items-center justify-center overflow-hidden bg-[#03070D] px-5 py-24"
    >
      {/* Pure dark radial vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(166,18,11,0.18)_0%,rgba(6,20,38,0.4)_38%,#03070D_75%)]"
      />

      {/* Synchronized WebGL Fluid Collision Canvas */}
      {perf.webglSupported && (
        <div className="pointer-events-none absolute inset-0">
          <Canvas
            dpr={perf.dpr}
            frameloop={inView ? "always" : "demand"}
            camera={{ position: [0, 0, 3.4], fov: 40 }}
            gl={{ antialias: true, powerPreference: "high-performance" }}
          >
            <ScrollSyncedSplash
              progressRef={progressRef}
              reducedMotion={perf.reducedMotion}
            />
          </Canvas>
        </div>
      )}

      {/* Centered Editorial Typography */}
      <div className="relative z-10 text-center select-none">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.36em] text-[#D4AF37]">
          WOK COLLISION
        </p>
        <h2 className="font-display text-[56px] leading-[0.94] font-bold tracking-tight sm:text-[96px] lg:text-[132px]">
          <span className="block text-[#FFF5E1]">Heat.</span>
          <span className="block font-serif font-normal italic text-[#FFD166]">
            Spice.
          </span>
          <span className="block text-[#FFF5E1]">Perfection.</span>
        </h2>
      </div>
    </section>
  );
}
