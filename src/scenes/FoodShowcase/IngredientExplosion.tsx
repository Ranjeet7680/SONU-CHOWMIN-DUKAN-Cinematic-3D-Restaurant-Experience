"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface IngredientExplosionProps {
  intensity?: number;
  includeChicken?: boolean;
  includeEgg?: boolean;
  reducedMotion?: boolean;
}

export function IngredientExplosion({
  intensity = 1,
  includeChicken = false,
  includeEgg = false,
  reducedMotion = false,
}: IngredientExplosionProps) {
  const groupRef = useRef<THREE.Group>(null);

  const particles = useMemo(() => {
    const items: Array<{
      type: "carrot" | "capsicum" | "onion" | "droplet" | "egg" | "chicken";
      angle: number;
      radius: number;
      height: number;
      speed: number;
    }> = [];

    for (let i = 0; i < 24; i++) {
      let type: typeof items[number]["type"] =
        i % 4 === 0
          ? "carrot"
          : i % 4 === 1
          ? "capsicum"
          : i % 4 === 2
          ? "onion"
          : "droplet";
      if (includeEgg && i % 6 === 5) type = "egg";
      if (includeChicken && i % 5 === 4) type = "chicken";

      items.push({
        type,
        angle: (i / 24) * Math.PI * 2,
        radius: 0.72 + (i % 4) * 0.16,
        height: 0.25 + ((i * 3) % 7) * 0.13,
        speed: 0.45 + (i % 4) * 0.15,
      });
    }
    return items;
  }, [includeChicken, includeEgg]);

  useFrame((state, delta) => {
    if (!groupRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, idx) => {
      const p = particles[idx];
      if (!p) return;
      const a = p.angle + t * 0.28;
      const r = p.radius * (0.85 + intensity * 0.32);
      child.position.set(
        Math.cos(a) * r,
        p.height * intensity + Math.sin(t * p.speed + idx) * 0.08,
        Math.sin(a) * r
      );
      child.rotation.x += delta * p.speed;
      child.rotation.y += delta * p.speed * 0.7;
    });
  });

  return (
    <group ref={groupRef}>
      {particles.map((p, idx) => {
        if (p.type === "carrot") {
          return (
            <mesh key={idx}>
              <boxGeometry args={[0.03, 0.024, 0.2]} />
              <meshPhysicalMaterial color="#F25C19" roughness={0.28} clearcoat={0.5} />
            </mesh>
          );
        }
        if (p.type === "capsicum") {
          return (
            <mesh key={idx}>
              <boxGeometry args={[0.11, 0.024, 0.11]} />
              <meshPhysicalMaterial color="#278E38" roughness={0.24} clearcoat={0.65} />
            </mesh>
          );
        }
        if (p.type === "onion") {
          return (
            <mesh key={idx}>
              <torusGeometry args={[0.09, 0.015, 8, 18]} />
              <meshStandardMaterial color="#E6B8C9" roughness={0.3} />
            </mesh>
          );
        }
        if (p.type === "egg") {
          return (
            <mesh key={idx}>
              <dodecahedronGeometry args={[0.065, 0]} />
              <meshStandardMaterial color="#F5C43D" roughness={0.35} />
            </mesh>
          );
        }
        if (p.type === "chicken") {
          return (
            <mesh key={idx}>
              <boxGeometry args={[0.12, 0.06, 0.075]} />
              <meshPhysicalMaterial color="#9E421F" roughness={0.25} clearcoat={0.6} />
            </mesh>
          );
        }
        return (
          <mesh key={idx} scale={[0.85, 1.35, 0.85]}>
            <sphereGeometry args={[0.042, 12, 12]} />
            <meshPhysicalMaterial
              color="#B8140C"
              roughness={0.05}
              clearcoat={1}
              clearcoatRoughness={0.04}
            />
          </mesh>
        );
      })}
    </group>
  );
}
