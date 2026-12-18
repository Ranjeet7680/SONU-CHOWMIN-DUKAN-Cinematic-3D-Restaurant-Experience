"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { steamVertexShader, steamFragmentShader } from "@/shaders/steamShader";

interface SteamParticlesProps {
  count?: number;
  originY?: number;
  spread?: number;
  color?: string;
  size?: number;
}

export function SteamParticles({
  count = 48,
  originY = 0.25,
  spread = 0.45,
  color = "#FFF5DF",
  size = 54,
}: SteamParticlesProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const angle = ((i * 137.5) % 360) * (Math.PI / 180);
      const radius = ((i % 11) / 11) * spread;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = originY + ((i % 5) * 0.04);
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      scales[i] = 0.65 + ((i * 7) % 10) * 0.08;
      phases[i] = i / count;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [count, originY, spread]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: size },
      uColor: { value: new THREE.Color(color) },
    }),
    [color, size]
  );

  useFrame((_, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += delta;
    }
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={steamVertexShader}
        fragmentShader={steamFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
