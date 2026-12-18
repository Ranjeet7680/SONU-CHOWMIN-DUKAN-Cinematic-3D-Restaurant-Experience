"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getFoodTextures } from "@/scenes/shared/foodTextures";
import { useDishPhotoMaps } from "@/scenes/shared/useDishPhotoTexture";

interface EggRollAssemblyProps {
  assemblyProgress?: number;
  autoRotate?: boolean;
  reducedMotion?: boolean;
  hasEgg?: boolean;
  hasChicken?: boolean;
  isLachha?: boolean;
  imagePath?: string;
}

function makeOrganicCylinder(radius: number, length: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radius, radius * 0.97, length, 40, 14, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const bump =
      Math.sin(angle * 7 + y * 5 + seed) * 0.012 +
      Math.cos(angle * 13 - y * 9) * 0.006;
    const scale = 1 + bump / Math.max(radius, 0.1);
    pos.setXYZ(i, x * scale, y, z * scale);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeChunkGeo(radius: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = Math.sin(x * 12 + seed) * Math.cos(y * 10 - seed) * 0.25;
    pos.setXYZ(i, x * (1 + n), y * (1 + n * 0.8), z * (1 + n));
  }
  geo.computeVertexNormals();
  return geo;
}

export function EggRollAssembly({
  assemblyProgress = 1,
  autoRotate = true,
  reducedMotion = false,
  hasEgg = true,
  hasChicken = true,
  isLachha = true,
  imagePath = "/images/chicken-egg-roll.jpg",
}: EggRollAssemblyProps) {
  const groupRef = useRef<THREE.Group>(null);
  const spread = 1 - Math.min(1, Math.max(0, assemblyProgress));

  const parathaTex = useMemo(() => getFoodTextures("paratha"), []);
  const omeletteTex = useMemo(() => getFoodTextures("omelette"), []);
  const chickenTex = useMemo(() => getFoodTextures("chicken"), []);
  const dishPhoto = useDishPhotoMaps(imagePath, 0.54);

  const outerParathaGeo = useMemo(() => makeOrganicCylinder(0.34, 1.56, 1.2), []);
  const innerFlakyGeo = useMemo(() => makeOrganicCylinder(0.356, 1.44, 3.4), []);
  const eggGeo = useMemo(() => makeOrganicCylinder(0.295, 1.6, 2.1), []);
  const chickenChunkGeo = useMemo(() => makeChunkGeo(0.068, 5.2), []);

  useFrame((_, delta) => {
    if (groupRef.current && autoRotate && !reducedMotion) {
      groupRef.current.rotation.y += delta * 0.42;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.25, 0.35, -0.18]}>
      {/* Outer Flaky Blistered Paratha */}
      <group position={[0, spread * 0.38, 0]}>
        <mesh geometry={outerParathaGeo} rotation={[0, 0, Math.PI / 2]} castShadow>
          <meshPhysicalMaterial
            color="#D6994B"
            map={parathaTex?.map}
            bumpMap={parathaTex?.bumpMap}
            bumpScale={0.026}
            roughnessMap={parathaTex?.roughnessMap}
            roughness={0.58}
            clearcoat={0.22}
            side={THREE.DoubleSide}
          />
        </mesh>

        {isLachha && (
          <>
            <mesh geometry={innerFlakyGeo} rotation={[0.3, 0, Math.PI / 2]} castShadow>
              <meshPhysicalMaterial
                color="#C48336"
                map={parathaTex?.map}
                bumpMap={parathaTex?.bumpMap}
                bumpScale={0.028}
                roughness={0.62}
                side={THREE.DoubleSide}
              />
            </mesh>
            {[-0.52, -0.22, 0.08, 0.38].map((x, idx) => (
              <mesh key={idx} position={[x, 0, 0]} rotation={[0.1 * idx, Math.PI / 2, 0]}>
                <torusGeometry args={[0.348, 0.014, 10, 36]} />
                <meshStandardMaterial
                  color="#9C5D1E"
                  map={parathaTex?.map}
                  roughness={0.65}
                />
              </mesh>
            ))}
          </>
        )}
      </group>

      {/* Folded Cooked Omelette Egg Layer */}
      {hasEgg && (
        <mesh
          geometry={eggGeo}
          position={[0, spread * 0.14, 0]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <meshPhysicalMaterial
            color="#F7CA44"
            map={omeletteTex?.map}
            bumpMap={omeletteTex?.bumpMap}
            bumpScale={0.02}
            roughnessMap={omeletteTex?.roughnessMap}
            roughness={0.38}
            clearcoat={0.25}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Spiced Chicken, Crispy Cabbage, Onion Rings & Glossy Red Chilli Sauce Core */}
      <group position={[0, -spread * 0.22, 0]}>
        {/* Photorealistic diagonal cross-section caps at both ends of the roll */}
        {[-0.79, 0.79].map((capX, cIdx) => (
          <mesh
            key={`cap-${cIdx}`}
            position={[capX, 0, 0]}
            rotation={[0, cIdx === 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
          >
            <circleGeometry args={[0.31, 32]} />
            <meshPhysicalMaterial
              color={dishPhoto ? "#FFFFFF" : "#A83B1A"}
              map={dishPhoto?.map}
              bumpMap={dishPhoto?.bumpMap}
              bumpScale={0.035}
              roughness={0.28}
              clearcoat={0.75}
            />
          </mesh>
        ))}

        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.09, 1.64, 18]} />
          <meshPhysicalMaterial
            color="#A8180E"
            roughness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.06}
          />
        </mesh>

        {[-0.78, 0.78].map((endX, sIdx) => (
          <group key={sIdx} position={[endX, 0, 0]}>
            {hasChicken &&
              [
                [0, 0.08, 0.08],
                [0, -0.09, 0.05],
                [0.03, 0.01, -0.07],
              ].map(([x, y, z], i) => (
                <mesh
                  key={`c-${i}`}
                  geometry={chickenChunkGeo}
                  position={[x, y, z]}
                  rotation={[i, sIdx, i * 0.4]}
                >
                  <meshPhysicalMaterial
                    color="#993518"
                    map={chickenTex?.map}
                    bumpMap={chickenTex?.bumpMap}
                    bumpScale={0.022}
                    roughness={0.26}
                    clearcoat={0.78}
                  />
                </mesh>
              ))}

            <mesh position={[0.04, 0.02, -0.09]} rotation={[0.4, 0.2, 0]}>
              <torusGeometry args={[0.075, 0.014, 8, 18, Math.PI * 1.4]} />
              <meshPhysicalMaterial color="#278E38" roughness={0.25} clearcoat={0.6} />
            </mesh>
            <mesh position={[0.03, 0.05, -0.02]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.11, 0.014, 8, 20]} />
              <meshPhysicalMaterial color="#E6B8C9" roughness={0.26} clearcoat={0.5} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
