"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbState } from "@/store/aiStore";
import { GoldenParticles } from "@/scenes/shared/GoldenParticles";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";

const orbVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 pos = position;
    float w1 = sin(pos.x * 4.5 + uTime * 3.0) * cos(pos.y * 4.0 - uTime * 2.4);
    float w2 = sin(pos.z * 5.2 + uTime * 3.6);
    pos += normal * (w1 + w2) * uAmp;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const orbFragmentShader = /* glsl */ `
  uniform vec3 uCoreColor;
  uniform vec3 uRimColor;
  uniform float uDim;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(vec3(2.2, 3.0, 2.5));

    float diff = max(dot(N, L), 0.0);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 48.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

    vec3 col = uCoreColor * (0.35 + diff * 0.8) + uRimColor * (spec * 1.1 + fresnel * 0.75);
    gl_FragColor = vec4(col * uDim, 1.0);
  }
`;

function LiquidGoldOrbMesh({
  orbState,
  audioLevel,
}: {
  orbState: OrbState;
  audioLevel: number;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 0.025 },
      uCoreColor: { value: new THREE.Color("#C79622") },
      uRimColor: { value: new THREE.Color("#FFF5DF") },
      uDim: { value: 1.0 },
    }),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (matRef.current) {
      const speed =
        orbState === "thinking" ? 2.2 : orbState === "speaking" ? 2.6 : 1.0;
      matRef.current.uniforms.uTime.value += delta * speed;

      const targetAmp =
        orbState === "speaking"
          ? 0.065 + Math.abs(Math.sin(t * 9)) * 0.045
          : orbState === "listening"
          ? 0.03 + audioLevel * 0.09
          : orbState === "thinking"
          ? 0.055
          : 0.022;

      matRef.current.uniforms.uAmp.value = THREE.MathUtils.lerp(
        matRef.current.uniforms.uAmp.value,
        targetAmp,
        0.14
      );

      matRef.current.uniforms.uDim.value = orbState === "muted" ? 0.42 : 1.0;
      matRef.current.uniforms.uCoreColor.value.set(
        orbState === "error" ? "#D97706" : "#C79622"
      );
    }

    if (ringRef.current) {
      const pulse =
        orbState === "listening"
          ? 1.15 + audioLevel * 0.45 + Math.sin(t * 4) * 0.06
          : orbState === "speaking"
          ? 1.2 + Math.sin(t * 7) * 0.1
          : 1.04 + Math.sin(t * 1.8) * 0.03;
      ringRef.current.scale.setScalar(pulse);
      ringRef.current.rotation.z += delta * (orbState === "thinking" ? 1.5 : 0.35);
    }
  });

  return (
    <group>
      <mesh>
        <icosahedronGeometry args={[0.78, 5]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={orbVertexShader}
          fragmentShader={orbFragmentShader}
          uniforms={uniforms}
        />
      </mesh>

      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0.25, 0]}>
        <torusGeometry args={[1.05, 0.012, 12, 64]} />
        <meshBasicMaterial
          color={orbState === "error" ? "#FF8214" : "#FFD166"}
          transparent
          opacity={orbState === "muted" ? 0.2 : 0.55}
        />
      </mesh>

      <GoldenParticles
        count={orbState === "thinking" ? 42 : 24}
        radius={1.55}
        speed={orbState === "thinking" ? 1.2 : 0.3}
      />
    </group>
  );
}

export function AudioVisualizer({
  orbState,
  audioLevel = 0,
  size = "lg",
}: {
  orbState: OrbState;
  audioLevel?: number;
  size?: "sm" | "lg";
}) {
  const perf = useDevicePerformance();

  if (!perf.webglSupported) {
    return (
      <div
        className={`flex items-center justify-center rounded-full border-2 border-[#D4AF37] bg-[radial-gradient(circle,#FFD166_0%,#C79622_45%,#061426_100%)] ${
          size === "sm" ? "h-full w-full" : "h-52 w-52"
        }`}
      />
    );
  }

  return (
    <div className={size === "sm" ? "h-full w-full" : "h-64 w-64 sm:h-80 sm:w-80"}>
      <Canvas
        dpr={perf.dpr}
        camera={{ position: [0, 0, 2.75], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.6} />
        <pointLight position={[2, 3, 2]} intensity={3} color="#FFD166" />
        <LiquidGoldOrbMesh orbState={orbState} audioLevel={audioLevel} />
      </Canvas>
    </div>
  );
}
