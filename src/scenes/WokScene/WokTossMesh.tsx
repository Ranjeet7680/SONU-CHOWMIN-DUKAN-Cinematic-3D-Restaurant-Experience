"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { flameVertexShader, flameFragmentShader } from "@/shaders/flameShader";
import { SteamParticles } from "@/scenes/shared/SteamParticles";

interface WokTossMeshProps {
  reducedMotion?: boolean;
  particleCount?: number;
}

export function WokTossMesh({
  reducedMotion = false,
  particleCount = 36,
}: WokTossMeshProps) {
  const flameRef = useRef<THREE.ShaderMaterial>(null);
  const tossGroupRef = useRef<THREE.Group>(null);
  const wokGroupRef = useRef<THREE.Group>(null);

  const wokGeo = useMemo(() => {
    const profile = [
      new THREE.Vector2(0.001, -0.35),
      new THREE.Vector2(0.45, -0.32),
      new THREE.Vector2(0.88, -0.05),
      new THREE.Vector2(1.18, 0.25),
      new THREE.Vector2(1.22, 0.28),
      new THREE.Vector2(1.14, 0.28),
      new THREE.Vector2(0.84, -0.02),
      new THREE.Vector2(0.42, -0.28),
      new THREE.Vector2(0.001, -0.30),
    ];
    return new THREE.LatheGeometry(profile, 44);
  }, []);

  const flameUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  const tossedStrands = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2;
      const r = 0.2 + (i % 4) * 0.16;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(r * Math.cos(a), 0.15, r * Math.sin(a)),
        new THREE.Vector3(r * 0.9 * Math.cos(a + 0.4), 0.58 + (i % 3) * 0.14, r * 0.9 * Math.sin(a + 0.4)),
        new THREE.Vector3(r * 1.1 * Math.cos(a + 0.8), 0.34 + (i % 2) * 0.15, r * 1.1 * Math.sin(a + 0.8)),
      ]);
      return new THREE.TubeGeometry(curve, 16, 0.02, 6, false);
    });
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (flameRef.current && !reducedMotion) {
      flameRef.current.uniforms.uTime.value = t;
    }
    if (wokGroupRef.current && !reducedMotion) {
      wokGroupRef.current.rotation.x = Math.sin(t * 2.4) * 0.08 + 0.12;
      wokGroupRef.current.position.y = Math.sin(t * 2.4) * 0.05;
    }
    if (tossGroupRef.current && !reducedMotion) {
      tossGroupRef.current.position.y = 0.12 + Math.abs(Math.sin(t * 2.4)) * 0.36;
      tossGroupRef.current.rotation.y += 0.01;
    }
  });

  return (
    <group>
      {/* Animated Wok Pan */}
      <group ref={wokGroupRef}>
        <mesh geometry={wokGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#14181F" metalness={0.85} roughness={0.36} />
        </mesh>
        {/* Wok handle */}
        <mesh position={[1.45, 0.36, 0]} rotation={[0, 0, -0.25]}>
          <cylinderGeometry args={[0.045, 0.055, 0.85, 16]} />
          <meshStandardMaterial color="#1A1A1A" roughness={0.55} />
        </mesh>

        {/* Tossed noodles and veggies rising from wok */}
        <group ref={tossGroupRef}>
          {tossedStrands.map((geo, i) => (
            <mesh key={i} geometry={geo}>
              <meshPhysicalMaterial color="#DAA23E" roughness={0.22} clearcoat={0.8} />
            </mesh>
          ))}
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const r = 0.3 + (i % 3) * 0.18;
            return (
              <mesh
                key={`v-${i}`}
                position={[r * Math.cos(a), 0.45 + (i % 4) * 0.12, r * Math.sin(a)]}
                rotation={[i, a, i * 0.5]}
              >
                <boxGeometry args={[0.05, 0.03, 0.15]} />
                <meshStandardMaterial color={i % 2 === 0 ? "#F25C19" : "#278E38"} roughness={0.3} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* Wok Fire Ring Underneath */}
      <group position={[0, -0.68, 0]}>
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((rot, idx) => (
          <mesh key={idx} rotation={[0, rot, 0]}>
            <planeGeometry args={[1.65, 0.9, 16, 16]} />
            <shaderMaterial
              ref={idx === 0 ? flameRef : undefined}
              vertexShader={flameVertexShader}
              fragmentShader={flameFragmentShader}
              uniforms={flameUniforms}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
        <pointLight color="#FF6B14" intensity={4.5} distance={4.5} position={[0, 0.1, 0]} />
      </group>

      {particleCount > 0 && (
        <SteamParticles count={particleCount} originY={0.4} spread={0.7} color="#FFD8A8" />
      )}
    </group>
  );
}
