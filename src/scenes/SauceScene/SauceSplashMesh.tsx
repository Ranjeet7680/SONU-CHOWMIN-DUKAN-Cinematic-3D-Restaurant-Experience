"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sauceVertexShader, sauceFragmentShader } from "@/shaders/sauceShader";

interface SauceSplashMeshProps {
  reducedMotion?: boolean;
}

export function SauceSplashMesh({ reducedMotion = false }: SauceSplashMeshProps) {
  const redMatRef = useRef<THREE.ShaderMaterial>(null);
  const oilMatRef = useRef<THREE.ShaderMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);

  const redUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTurbulence: { value: 0.11 },
      uBaseColor: { value: new THREE.Color("#A6120B") },
      uHighlightColor: { value: new THREE.Color("#FFD166") },
      uGloss: { value: 64.0 },
    }),
    []
  );

  const oilUniforms = useMemo(
    () => ({
      uTime: { value: 1.4 },
      uTurbulence: { value: 0.09 },
      uBaseColor: { value: new THREE.Color("#D48806") },
      uHighlightColor: { value: new THREE.Color("#FFF5DF") },
      uGloss: { value: 96.0 },
    }),
    []
  );

  const droplets = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const r = 0.72 + (i % 4) * 0.24;
        return {
          pos: [Math.cos(a) * r, ((i % 5) - 2) * 0.24, Math.sin(a) * r] as [
            number,
            number,
            number,
          ],
          scale: 0.04 + (i % 3) * 0.025,
          isOil: i % 3 === 0,
        };
      }),
    []
  );

  useFrame((_, delta) => {
    const step = reducedMotion ? 0 : delta * 0.85;
    if (redMatRef.current) redMatRef.current.uniforms.uTime.value += step;
    if (oilMatRef.current) oilMatRef.current.uniforms.uTime.value += step;
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y += delta * 0.28;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Glossy red chilli sauce splash ribbon */}
      <mesh rotation={[0.35, 0.2, 0.15]}>
        <torusKnotGeometry args={[0.62, 0.16, 128, 24, 2, 3]} />
        <shaderMaterial
          ref={redMatRef}
          vertexShader={sauceVertexShader}
          fragmentShader={sauceFragmentShader}
          uniforms={redUniforms}
          transparent
        />
      </mesh>

      {/* Colliding golden cooking oil arc */}
      <mesh rotation={[-0.45, 0.8, -0.3]} scale={0.84}>
        <torusKnotGeometry args={[0.56, 0.11, 112, 20, 3, 2]} />
        <shaderMaterial
          ref={oilMatRef}
          vertexShader={sauceVertexShader}
          fragmentShader={sauceFragmentShader}
          uniforms={oilUniforms}
          transparent
        />
      </mesh>

      {/* Suspended liquid droplets */}
      {droplets.map((d, i) => (
        <mesh key={i} position={d.pos} scale={[1, 1.35, 1]}>
          <sphereGeometry args={[d.scale, 16, 16]} />
          <meshPhysicalMaterial
            color={d.isOil ? "#FFB703" : "#B8140C"}
            roughness={0.04}
            transmission={d.isOil ? 0.55 : 0.15}
            thickness={0.4}
            clearcoat={1}
            clearcoatRoughness={0.03}
          />
        </mesh>
      ))}
    </group>
  );
}
