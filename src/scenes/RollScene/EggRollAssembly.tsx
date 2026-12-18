"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getFoodTextures } from "@/scenes/shared/foodTextures";
import { useTileFoodMaps } from "@/scenes/shared/useDishPhotoTexture";

interface EggRollAssemblyProps {
  assemblyProgress?: number;
  autoRotate?: boolean;
  reducedMotion?: boolean;
  hasEgg?: boolean;
  hasChicken?: boolean;
  isLachha?: boolean;
  imagePath?: string;
}

/**
 * Builds a genuine spiraled open-ended paratha wrap with a visible folded flap
 * and natural diagonal cut opening at the front — never a closed uniform cylinder.
 */
function createSpiralWrapGeometry(
  innerR: number,
  outerR: number,
  length: number,
  turns = 1.45,
  slant = 0.18,
  seed = 1
): THREE.BufferGeometry {
  const uSegs = 64; // around spiral
  const vSegs = 22; // along roll length
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let vIdx = 0; vIdx <= vSegs; vIdx++) {
    const vn = vIdx / vSegs; // 0 (back) .. 1 (front open end)
    for (let uIdx = 0; uIdx <= uSegs; uIdx++) {
      const un = uIdx / uSegs;
      const theta = un * Math.PI * 2 * turns;
      // Spiral outward so outer edge visibly overlaps inner wrap
      const rBase = THREE.MathUtils.lerp(innerR, outerR, un);
      // Natural dough hand-rolled irregularity
      const crinkle =
        Math.sin(theta * 3.1 + vn * 6.0 + seed) * 0.009 +
        Math.cos(theta * 7.2 - vn * 9.0) * 0.004;
      // Slight pinch at back end
      const taper = 0.92 + 0.08 * Math.sin(vn * Math.PI * 0.85);
      const r = rBase * taper + crinkle;

      // Slanted diagonal cut at the front end
      const x = (vn - 0.5) * length + (vn > 0.7 ? Math.cos(theta) * slant * (vn - 0.7) : 0);
      const y = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      positions.push(x, y, z);
      uvs.push(un * 1.4, vn * 1.6);
    }
  }

  const stride = uSegs + 1;
  for (let vIdx = 0; vIdx < vSegs; vIdx++) {
    for (let uIdx = 0; uIdx < uSegs; uIdx++) {
      const i0 = vIdx * stride + uIdx;
      const i1 = i0 + 1;
      const i2 = i0 + stride;
      const i3 = i2 + 1;
      indices.push(i0, i2, i1);
      indices.push(i1, i2, i3);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createCrispyChunkGeo(radius: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n1 = Math.sin(x * 13 + seed) * Math.cos(y * 11 - seed);
    const n2 = Math.sin(z * 19 + seed * 1.7) * 0.45;
    const s = 1 + (n1 + n2) * 0.25;
    pos.setXYZ(i, x * s * 1.25, y * s * 0.85, z * s);
  }
  geo.computeVertexNormals();
  return geo;
}

function SingleStreetRoll({
  spread,
  hasEgg,
  hasChicken,
  isLachha,
}: {
  spread: number;
  hasEgg: boolean;
  hasChicken: boolean;
  isLachha: boolean;
}) {
  const parathaMaps = useTileFoodMaps("/textures/paratha-crust.jpg", 1.5, 165, 240);
  const chickenMaps = useTileFoodMaps("/textures/crispy-chicken.jpg", 1.4, 45, 160);
  const omeletteTex = useMemo(() => getFoodTextures("omelette"), []);

  const outerWrapGeo = useMemo(
    () => createSpiralWrapGeometry(0.245, 0.31, 1.46, 1.42, 0.22, 1.3),
    []
  );
  const lachhaLayerGeo = useMemo(
    () => createSpiralWrapGeometry(0.29, 0.33, 1.32, 1.25, 0.16, 4.1),
    []
  );
  const eggWrapGeo = useMemo(
    () => createSpiralWrapGeometry(0.215, 0.268, 1.5, 1.32, 0.2, 2.7),
    []
  );
  const chickenGeo = useMemo(() => createCrispyChunkGeo(0.058, 6.2), []);

  // Shredded cabbage & capsicum curves inside the open front & back mouth
  const veggieShreds = useMemo(() => {
    const items: Array<{ geo: THREE.TubeGeometry; color: string }> = [];
    const palette = ["#248A34", "#5CC44E", "#DFEAD2", "#E6B0C4", "#F25C19"];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const r = 0.05 + (i % 4) * 0.042;
      const side = i < 12 ? 0.68 : -0.66;
      const dir = i < 12 ? 1 : -1;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side - dir * 0.18, Math.cos(a) * r, Math.sin(a) * r),
        new THREE.Vector3(side, Math.cos(a + 0.3) * r * 1.15, Math.sin(a + 0.3) * r * 1.15),
        new THREE.Vector3(
          side + dir * (0.1 + (i % 3) * 0.04),
          Math.cos(a + 0.6) * (r * 0.9) - 0.02,
          Math.sin(a + 0.6) * (r * 0.9)
        ),
      ]);
      items.push({
        geo: new THREE.TubeGeometry(curve, 10, 0.013, 6, false),
        color: palette[i % palette.length],
      });
    }
    return items;
  }, []);

  return (
    <group>
      {/* Matte blistered golden-tan spiraled paratha */}
      <group position={[0, spread * 0.36, 0]}>
        <mesh geometry={outerWrapGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={parathaMaps ? "#FFFFFF" : "#D6AE68"}
            map={parathaMaps?.map}
            bumpMap={parathaMaps?.bumpMap}
            bumpScale={0.024}
            roughnessMap={parathaMaps?.roughnessMap}
            roughness={0.86}
            clearcoat={0.04}
            side={THREE.DoubleSide}
          />
        </mesh>

        {isLachha && (
          <mesh geometry={lachhaLayerGeo} castShadow receiveShadow>
            <meshPhysicalMaterial
              color={parathaMaps ? "#FFF8EB" : "#C99E54"}
              map={parathaMaps?.map}
              bumpMap={parathaMaps?.bumpMap}
              bumpScale={0.028}
              roughness={0.84}
              clearcoat={0.05}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>

      {/* Fluffy pale-yellow omelette spiral lining */}
      {hasEgg && (
        <mesh geometry={eggWrapGeo} position={[0, spread * 0.14, 0]} castShadow>
          <meshPhysicalMaterial
            color="#F5D35E"
            map={omeletteTex?.map}
            bumpMap={omeletteTex?.bumpMap}
            bumpScale={0.018}
            roughness={0.62}
            clearcoat={0.08}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Open hollow mouth filling: shredded cabbage, capsicum, onion rings, sauce & chicken */}
      <group position={[0, -spread * 0.2, 0]}>
        {/* Deep dark savory shadow core inside hollow roll */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.175, 0.175, 1.28, 20]} />
          <meshStandardMaterial color="#24160D" roughness={0.9} />
        </mesh>

        {/* Glossy red chilli sauce streak peeking out at open ends */}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0.04, -0.05, 0.04]}>
          <cylinderGeometry args={[0.045, 0.055, 1.56, 12]} />
          <meshPhysicalMaterial color="#A8180E" roughness={0.08} clearcoat={0.95} />
        </mesh>

        {/* 3D shredded vegetables & onion strips spilling slightly from open ends */}
        {veggieShreds.map((v, idx) => (
          <mesh key={`shred-${idx}`} geometry={v.geo} castShadow>
            <meshPhysicalMaterial color={v.color} roughness={0.32} clearcoat={0.45} />
          </mesh>
        ))}

        {/* Crispy spiced chicken chunks tucked inside the open ends */}
        {hasChicken &&
          [
            [0.68, 0.04, 0.04],
            [0.72, -0.04, -0.05],
            [0.63, 0.07, -0.04],
            [-0.66, 0.03, 0.05],
            [-0.64, -0.04, -0.04],
          ].map((pos, idx) => (
            <mesh
              key={`chk-${idx}`}
              geometry={chickenGeo}
              position={pos as [number, number, number]}
              rotation={[idx * 0.7, idx * 1.1, 0.3]}
              castShadow
            >
              <meshPhysicalMaterial
                color={chickenMaps ? "#FFFFFF" : "#9E3618"}
                map={chickenMaps?.map}
                bumpMap={chickenMaps?.bumpMap}
                bumpScale={0.028}
                roughnessMap={chickenMaps?.roughnessMap}
                roughness={0.35}
                clearcoat={0.65}
              />
            </mesh>
          ))}
      </group>
    </group>
  );
}

export function EggRollAssembly({
  assemblyProgress = 1,
  autoRotate = true,
  reducedMotion = false,
  hasEgg = true,
  hasChicken = true,
  isLachha = true,
}: EggRollAssemblyProps) {
  const groupRef = useRef<THREE.Group>(null);
  const spread = 1 - Math.min(1, Math.max(0, assemblyProgress));

  useFrame((_, delta) => {
    if (groupRef.current && autoRotate && !reducedMotion) {
      groupRef.current.rotation.y += delta * 0.36;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.24, 0.42, -0.1]}>
      {/* Primary Hero Street Roll */}
      <group position={[-0.14, 0.04, 0.14]} rotation={[0.05, 0.14, 0]}>
        <SingleStreetRoll
          spread={spread}
          hasEgg={hasEgg}
          hasChicken={hasChicken}
          isLachha={isLachha}
        />
      </group>

      {/* Companion Diagonal Roll Half (just like authentic dual street roll plating) */}
      <group
        position={[0.24, -0.16, -0.22]}
        rotation={[-0.08, -0.22, 0.06]}
        scale={0.88}
      >
        <SingleStreetRoll
          spread={spread}
          hasEgg={hasEgg}
          hasChicken={hasChicken}
          isLachha={isLachha}
        />
      </group>
    </group>
  );
}
