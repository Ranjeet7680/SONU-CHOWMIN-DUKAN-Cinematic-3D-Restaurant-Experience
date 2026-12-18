"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface FloatingIngredientsProps {
  spread?: number;
  reducedMotion?: boolean;
}

export function FloatingIngredients({
  spread = 1,
  reducedMotion = false,
}: FloatingIngredientsProps) {
  const groupRef = useRef<THREE.Group>(null);

  const items = useMemo(() => {
    const list: Array<{
      kind: "noodle" | "carrot" | "capsicum" | "onion" | "cabbage" | "droplet" | "chicken";
      pos: [number, number, number];
      rot: [number, number, number];
      speed: number;
    }> = [];

    const kinds: Array<typeof list[number]["kind"]> = [
      "noodle",
      "carrot",
      "capsicum",
      "onion",
      "cabbage",
      "droplet",
      "chicken",
    ];

    for (let i = 0; i < 28; i++) {
      const phi = (i / 28) * Math.PI * 2;
      const radius = 0.85 + ((i * 3) % 7) * 0.22;
      const y = (((i * 5) % 11) - 5) * 0.22;
      list.push({
        kind: kinds[i % kinds.length],
        pos: [Math.cos(phi) * radius, y, Math.sin(phi) * radius],
        rot: [i * 0.5, i * 0.8, i * 0.3],
        speed: 0.4 + (i % 5) * 0.18,
      });
    }
    return list;
  }, []);

  const noodleTwist = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, -0.06, 0),
      new THREE.Vector3(-0.08, 0.08, 0.06),
      new THREE.Vector3(0.09, -0.05, -0.05),
      new THREE.Vector3(0.24, 0.07, 0.03),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.02, 6, false);
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, idx) => {
      const item = items[idx];
      if (!item) return;
      child.rotation.x += delta * item.speed * 0.5;
      child.rotation.y += delta * item.speed * 0.7;
      child.position.set(
        item.pos[0] * spread,
        item.pos[1] * spread + Math.sin(t * item.speed + idx) * 0.08,
        item.pos[2] * spread
      );
    });
  });

  return (
    <group ref={groupRef}>
      {items.map((item, idx) => {
        if (item.kind === "noodle") {
          return (
            <mesh key={idx} geometry={noodleTwist} position={item.pos} rotation={item.rot}>
              <meshPhysicalMaterial color="#DDA643" roughness={0.22} clearcoat={0.8} />
            </mesh>
          );
        }
        if (item.kind === "carrot") {
          return (
            <mesh key={idx} position={item.pos} rotation={item.rot}>
              <boxGeometry args={[0.035, 0.03, 0.28]} />
              <meshPhysicalMaterial color="#F25C19" roughness={0.28} clearcoat={0.5} />
            </mesh>
          );
        }
        if (item.kind === "capsicum") {
          return (
            <mesh key={idx} position={item.pos} rotation={item.rot}>
              <boxGeometry args={[0.14, 0.028, 0.14]} />
              <meshPhysicalMaterial color="#278E38" roughness={0.25} clearcoat={0.7} />
            </mesh>
          );
        }
        if (item.kind === "onion") {
          return (
            <mesh key={idx} position={item.pos} rotation={item.rot}>
              <torusGeometry args={[0.11, 0.018, 10, 24]} />
              <meshPhysicalMaterial color="#E6B8C9" roughness={0.3} clearcoat={0.4} />
            </mesh>
          );
        }
        if (item.kind === "cabbage") {
          return (
            <mesh key={idx} position={item.pos} rotation={item.rot}>
              <boxGeometry args={[0.16, 0.016, 0.1]} />
              <meshStandardMaterial color="#B5CF8A" roughness={0.4} />
            </mesh>
          );
        }
        if (item.kind === "droplet") {
          return (
            <mesh key={idx} position={item.pos} scale={[0.8, 1.35, 0.8]}>
              <sphereGeometry args={[0.052, 14, 14]} />
              <meshPhysicalMaterial
                color="#B8190E"
                roughness={0.05}
                clearcoat={1.0}
                clearcoatRoughness={0.04}
              />
            </mesh>
          );
        }
        return (
          <mesh key={idx} position={item.pos} rotation={item.rot}>
            <dodecahedronGeometry args={[0.09, 0]} />
            <meshPhysicalMaterial color="#9C4321" roughness={0.26} clearcoat={0.6} />
          </mesh>
        );
      })}
    </group>
  );
}
