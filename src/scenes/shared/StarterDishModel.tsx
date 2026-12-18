"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getFoodTextures } from "@/scenes/shared/foodTextures";
import { useTileFoodMaps } from "@/scenes/shared/useDishPhotoTexture";
import { SculptedFoodDome } from "@/scenes/shared/SculptedFoodDome";
import { SteamParticles } from "@/scenes/shared/SteamParticles";

interface StarterDishModelProps {
  kind: "starter-chicken-chilli" | "starter-manchurian";
  exploded?: boolean;
  particleCount?: number;
  animateMotion?: boolean;
}

/**
 * Multi-octave irregular craggy geometry matching crispy fried chicken chunks or dumplings.
 */
function createCraggyNuggetGeo(
  radius: number,
  seed: number,
  isChicken: boolean
): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const low = Math.sin(x * 8.2 + seed) * Math.cos(y * 7.5 - seed * 0.7);
    const mid = Math.sin(z * 16.5 + seed * 1.4) * Math.cos(x * 14.1);
    const crisp = Math.sin((x + y + z) * 28.0 + seed * 2.1) * 0.35;

    const amp = isChicken ? 0.28 : 0.14;
    const s = 1 + (low * 0.55 + mid * 0.3 + crisp * 0.15) * amp;

    // Elongate chicken chunks organically; keep Manchurian balls rounder
    const stretchX = isChicken ? 1.28 : 1.05;
    const stretchY = isChicken ? 0.78 : 0.92;
    pos.setXYZ(i, x * s * stretchX, y * s * stretchY, z * s);
  }
  geo.computeVertexNormals();
  return geo;
}

function createWholeRedChilliGeo(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, 0.02, 0),
    new THREE.Vector3(-0.04, 0.06, 0.04),
    new THREE.Vector3(0.06, 0.04, 0.02),
    new THREE.Vector3(0.15, -0.02, -0.03),
  ]);
  return new THREE.TubeGeometry(curve, 14, 0.022, 8, false);
}

function createBellPepperChunkGeo(seed: number): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(0.14, 0.026, 0.13, 4, 1, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Natural curved sauté bend
    const bend = (x * x + z * z) * 1.8 + Math.sin(x * 12 + seed) * 0.008;
    pos.setXYZ(i, x, y - bend, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function StarterDishModel({
  kind,
  exploded = false,
  particleCount = 28,
  animateMotion = true,
}: StarterDishModelProps) {
  const chunksRef = useRef<THREE.Group>(null);
  const garnishRef = useRef<THREE.Group>(null);

  const isChilli = kind === "starter-chicken-chilli";

  const ceramicTex = useMemo(() => getFoodTextures("ceramic"), []);
  const chickenMaps = useTileFoodMaps(
    "/textures/crispy-chicken.jpg",
    1.35,
    30,
    145
  );

  const bowlGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.001, -0.36),
      new THREE.Vector2(0.56, -0.36),
      new THREE.Vector2(0.76, -0.18),
      new THREE.Vector2(1.0, 0.1),
      new THREE.Vector2(1.08, 0.24),
      new THREE.Vector2(1.03, 0.26),
      new THREE.Vector2(0.88, 0.06),
      new THREE.Vector2(0.62, -0.18),
      new THREE.Vector2(0.001, -0.26),
    ];
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  const nuggets = useMemo(() => {
    const spots: Array<{ pos: [number, number, number]; rot: [number, number, number]; r: number }> =
      isChilli
        ? [
            { pos: [0.02, 0.38, 0.02], rot: [0.2, 0.5, 0.1], r: 0.14 },
            { pos: [-0.28, 0.3, 0.14], rot: [0.4, 1.2, -0.2], r: 0.135 },
            { pos: [0.3, 0.28, 0.12], rot: [-0.3, 2.1, 0.2], r: 0.13 },
            { pos: [0.12, 0.31, -0.28], rot: [0.5, 0.8, 0.3], r: 0.135 },
            { pos: [-0.18, 0.29, -0.26], rot: [-0.2, 1.7, -0.3], r: 0.13 },
            { pos: [0.42, 0.2, -0.16], rot: [0.1, 2.7, 0.4], r: 0.125 },
            { pos: [-0.42, 0.2, -0.08], rot: [0.3, 0.3, -0.4], r: 0.125 },
            { pos: [0.05, 0.24, 0.38], rot: [-0.4, 1.5, 0.1], r: 0.13 },
            { pos: [-0.22, 0.21, 0.36], rot: [0.2, 2.4, -0.2], r: 0.12 },
            { pos: [0.26, 0.22, -0.34], rot: [-0.1, 0.9, 0.2], r: 0.12 },
          ]
        : [
            { pos: [0, 0.34, 0], rot: [0, 0.4, 0], r: 0.15 },
            { pos: [0.33, 0.23, 0.17], rot: [0.2, 1.1, 0], r: 0.145 },
            { pos: [-0.31, 0.23, 0.19], rot: [0.1, 2.2, 0], r: 0.145 },
            { pos: [0.13, 0.22, -0.34], rot: [-0.2, 0.8, 0], r: 0.145 },
            { pos: [-0.33, 0.21, -0.2], rot: [0.3, 1.6, 0], r: 0.14 },
            { pos: [0.35, 0.2, -0.21], rot: [-0.1, 2.7, 0], r: 0.14 },
            { pos: [0.17, 0.36, 0.22], rot: [0.2, 0.5, 0], r: 0.14 },
            { pos: [-0.16, 0.34, -0.17], rot: [-0.2, 1.9, 0], r: 0.14 },
          ];

    return spots.map((s, idx) => ({
      ...s,
      geo: createCraggyNuggetGeo(s.r, idx * 3.7 + 2, isChilli),
    }));
  }, [isChilli]);

  const capsicumGeos = useMemo(
    () => Array.from({ length: 8 }, (_, i) => createBellPepperChunkGeo(i * 2.1)),
    []
  );
  const redChilliGeo = useMemo(() => createWholeRedChilliGeo(), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const targetChunksY = exploded ? 0.38 : 0;
    const targetGarnishY = exploded ? 0.68 : 0;

    if (chunksRef.current) {
      chunksRef.current.position.y = THREE.MathUtils.lerp(
        chunksRef.current.position.y,
        targetChunksY,
        Math.min(1, delta * 7)
      );
      if (animateMotion && !isChilli) {
        chunksRef.current.children.forEach((child, idx) => {
          child.rotation.y += delta * (0.28 + (idx % 3) * 0.12);
        });
      }
    }

    if (garnishRef.current) {
      garnishRef.current.position.y = THREE.MathUtils.lerp(
        garnishRef.current.position.y,
        targetGarnishY,
        Math.min(1, delta * 7)
      );
      if (animateMotion) {
        garnishRef.current.position.y += Math.sin(t * 1.5) * 0.008;
      }
    }
  });

  return (
    <group>
      {/* Matte black stoneware bowl with brushed gold rim */}
      <mesh geometry={bowlGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#101722"
          map={ceramicTex?.map}
          bumpMap={ceramicTex?.bumpMap}
          bumpScale={0.015}
          roughnessMap={ceramicTex?.roughnessMap}
          roughness={0.32}
          metalness={0.18}
          clearcoat={0.6}
        />
      </mesh>
      <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.055, 0.012, 16, 64]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.94} roughness={0.16} />
      </mesh>

      {/* Sculpted glossy photo-relief dish bed */}
      <SculptedFoodDome
        imagePath={isChilli ? "/images/chicken-chilli.jpg" : "/images/manchurian.jpg"}
        radius={0.9}
        height={0.28}
        yOffset={0.07}
        bumpScale={0.055}
        clearcoat={0.96}
        cropScale={0.54}
      />

      {/* Craggy glazed crispy Chicken Chilli pieces or Manchurian dumplings */}
      <group ref={chunksRef}>
        {nuggets.map((n, i) => (
          <mesh key={i} geometry={n.geo} position={n.pos} rotation={n.rot} castShadow receiveShadow>
            <meshPhysicalMaterial
              color={chickenMaps ? (isChilli ? "#FFF4EC" : "#9E5E3C") : isChilli ? "#9E2810" : "#5A240E"}
              map={chickenMaps?.map}
              bumpMap={chickenMaps?.bumpMap}
              bumpScale={0.036}
              roughnessMap={chickenMaps?.roughnessMap}
              roughness={0.22}
              clearcoat={0.92}
              clearcoatRoughness={0.08}
            />
          </mesh>
        ))}
      </group>

      {/* Sautéed green/yellow capsicum squares, whole dried red chillies & onion garnish */}
      <group ref={garnishRef}>
        {isChilli ? (
          <>
            {capsicumGeos.map((geo, i) => {
              const a = (i / capsicumGeos.length) * Math.PI * 2 + 0.4;
              const r = 0.28 + (i % 3) * 0.13;
              const y = 0.34 + (i % 3) * 0.05;
              const isYellow = i % 3 === 1;
              return (
                <mesh
                  key={`cap-${i}`}
                  geometry={geo}
                  position={[r * Math.cos(a), y, r * Math.sin(a)]}
                  rotation={[0.25, a, 0.2]}
                  castShadow
                >
                  <meshPhysicalMaterial
                    color={isYellow ? "#D4B61E" : "#3E8B22"}
                    roughness={0.22}
                    clearcoat={0.82}
                  />
                </mesh>
              );
            })}

            {/* Whole glossy sautéed dried red chillies */}
            {[
              { pos: [-0.12, 0.42, 0.24], rot: [0.2, 0.6, 0.1] },
              { pos: [0.26, 0.38, -0.05], rot: [-0.1, 2.2, 0.2] },
            ].map((ch, idx) => (
              <mesh
                key={`rc-${idx}`}
                geometry={redChilliGeo}
                position={ch.pos as [number, number, number]}
                rotation={ch.rot as [number, number, number]}
                castShadow
              >
                <meshPhysicalMaterial
                  color="#7D0C08"
                  roughness={0.1}
                  clearcoat={1}
                  clearcoatRoughness={0.05}
                />
              </mesh>
            ))}
          </>
        ) : (
          Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2;
            const r = 0.12 + (i % 4) * 0.14;
            return (
              <mesh
                key={`so-${i}`}
                position={[r * Math.cos(a), 0.38 + (i % 3) * 0.05, r * Math.sin(a)]}
                rotation={[Math.PI / 2, 0, i]}
              >
                <torusGeometry args={[0.032, 0.011, 8, 16]} />
                <meshPhysicalMaterial color="#4DC23C" roughness={0.28} clearcoat={0.55} />
              </mesh>
            );
          })
        )}
      </group>

      <SteamParticles count={particleCount} originY={0.36} spread={0.5} />
    </group>
  );
}
