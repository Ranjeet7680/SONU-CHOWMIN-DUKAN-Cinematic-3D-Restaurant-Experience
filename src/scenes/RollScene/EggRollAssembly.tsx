"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getFoodTextures } from "@/scenes/shared/foodTextures";

interface EggRollAssemblyProps {
  /** 0 = exploded/assembling layers, 1 = assembled roll */
  assemblyProgress?: number;
  autoRotate?: boolean;
  reducedMotion?: boolean;
}

export function EggRollAssembly({
  assemblyProgress = 1,
  autoRotate = true,
  reducedMotion = false,
}: EggRollAssemblyProps) {
  const groupRef = useRef<THREE.Group>(null);
  const spread = 1 - Math.min(1, Math.max(0, assemblyProgress));
  const parathaTex = useMemo(() => getFoodTextures("paratha"), []);
  const omeletteTex = useMemo(() => getFoodTextures("omelette"), []);
  const chickenTex = useMemo(() => getFoodTextures("chicken"), []);

  useFrame((_, delta) => {
    if (groupRef.current && autoRotate && !reducedMotion) {
      groupRef.current.rotation.y += delta * 0.42;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.25, 0.35, -0.18]}>
      {/* Outer Flaky Lachha Paratha */}
      <group position={[0, spread * 0.38, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.34, 0.34, 1.55, 32, 1, true]} />
          <meshStandardMaterial
            color="#D6994B"
            map={parathaTex?.map}
            bumpMap={parathaTex?.bumpMap}
            bumpScale={0.024}
            roughnessMap={parathaTex?.roughnessMap}
            roughness={0.62}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Flaky lachha rings */}
        {[-0.45, 0, 0.45].map((x, idx) => (
          <mesh key={idx} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.345, 0.018, 10, 32]} />
            <meshStandardMaterial color="#B5752B" roughness={0.62} />
          </mesh>
        ))}
        {/* Toasted brown griddle spots */}
        {[
          [-0.35, 0.34, 0.05],
          [0.12, 0.32, -0.12],
          [0.42, -0.28, 0.18],
          [-0.15, -0.32, -0.1],
        ].map((pos, idx) => (
          <mesh key={`spot-${idx}`} position={pos as [number, number, number]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#4A2710" roughness={0.75} />
          </mesh>
        ))}
      </group>

      {/* Cooked Omelette Egg Layer */}
      <mesh
        position={[0, spread * 0.12, 0]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.295, 0.295, 1.59, 28, 1, true]} />
        <meshStandardMaterial
          color="#F7CA44"
          map={omeletteTex?.map}
          bumpMap={omeletteTex?.bumpMap}
          bumpScale={0.018}
          roughnessMap={omeletteTex?.roughnessMap}
          roughness={0.42}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Spiced Chicken & Sliced Onion Core */}
      <group position={[0, -spread * 0.22, 0]}>
        {/* Sauce streak */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.09, 1.62, 14]} />
          <meshPhysicalMaterial
            color="#A8180E"
            roughness={0.12}
            clearcoat={0.95}
          />
        </mesh>

        {/* Chicken & Veggie pieces emerging at ends */}
        {[-0.78, 0.78].map((endX, sIdx) => (
          <group key={sIdx} position={[endX, 0, 0]}>
            {[
              [0, 0.08, 0.08, "#993B1D"],
              [0, -0.09, 0.05, "#993B1D"],
              [0.04, 0.02, -0.09, "#278E38"],
              [-0.02, -0.04, -0.07, "#F25C19"],
            ].map(([x, y, z, col], i) => (
              <mesh key={i} position={[x as number, y as number, z as number]}>
                <boxGeometry args={[0.16, 0.06, 0.07]} />
                <meshStandardMaterial
                  color={col as string}
                  map={i < 2 ? chickenTex?.map : undefined}
                  bumpMap={i < 2 ? chickenTex?.bumpMap : undefined}
                  bumpScale={0.018}
                  roughness={0.32}
                />
              </mesh>
            ))}
            {/* Onion rings */}
            <mesh position={[0.03, 0.05, -0.02]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.11, 0.014, 8, 18]} />
              <meshStandardMaterial color="#E6B8C9" roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
