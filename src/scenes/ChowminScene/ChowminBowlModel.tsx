"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SteamParticles } from "@/scenes/shared/SteamParticles";
import { getFoodTextures } from "@/scenes/shared/foodTextures";
import { SculptedFoodDome } from "@/scenes/shared/SculptedFoodDome";

const VARIANT_IMAGE: Record<
  NonNullable<ChowminBowlModelProps["variant"]>,
  string
> = {
  veg: "/images/veg-chowmin.jpg",
  egg: "/images/egg-chowmin.jpg",
  chicken: "/images/chicken-chowmin.jpg",
  "special-veg": "/images/special-veg-chowmin.jpg",
  "special-non-veg": "/images/special-non-veg-chowmin.jpg",
};

interface ChowminBowlModelProps {
  variant?: "veg" | "egg" | "chicken" | "special-veg" | "special-non-veg";
  withChopsticks?: boolean;
  particleCount?: number;
  autoRotateSpeed?: number;
  reducedMotion?: boolean;
  explodeFactor?: number;
}

function createBowlProfile(): THREE.Vector2[] {
  return [
    new THREE.Vector2(0.001, -0.42),
    new THREE.Vector2(0.54, -0.42),
    new THREE.Vector2(0.68, -0.26),
    new THREE.Vector2(0.92, 0.04),
    new THREE.Vector2(1.06, 0.28),
    new THREE.Vector2(1.01, 0.30),
    new THREE.Vector2(0.86, 0.06),
    new THREE.Vector2(0.60, -0.22),
    new THREE.Vector2(0.001, -0.30),
  ];
}

function makeDisplacedBlobGeo(radius: number, seed: number, detail = 2, amp = 0.22): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n =
      Math.sin(x * 11.3 + seed) * Math.cos(y * 9.7 - seed * 0.7) * 0.5 +
      Math.sin(z * 14.1 + seed * 1.3) * 0.5;
    const scale = 1 + n * amp;
    pos.setXYZ(i, x * scale, y * scale * 0.78, z * scale);
  }
  geo.computeVertexNormals();
  return geo;
}

export function ChowminBowlModel({
  variant = "veg",
  withChopsticks = true,
  particleCount = 46,
  autoRotateSpeed = 0.22,
  reducedMotion = false,
  explodeFactor = 0,
}: ChowminBowlModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const liftedGroupRef = useRef<THREE.Group>(null);

  const bowlGeo = useMemo(() => new THREE.LatheGeometry(createBowlProfile(), 56), []);
  const noodleTex = useMemo(() => getFoodTextures("noodle"), []);
  const ceramicTex = useMemo(() => getFoodTextures("ceramic"), []);
  const woodTex = useMemo(() => getFoodTextures("wood"), []);
  const chickenTex = useMemo(() => getFoodTextures("chicken"), []);
  const omeletteTex = useMemo(() => getFoodTextures("omelette"), []);

  const hasEgg = variant === "egg" || variant === "special-non-veg";
  const hasChicken = variant === "chicken" || variant === "special-non-veg";

  // High-density curly noodle strands with natural wave irregularity
  const noodleCurves = useMemo(() => {
    const curves: THREE.TubeGeometry[] = [];
    const total = 64;
    for (let i = 0; i < total; i++) {
      const baseAngle = (i / total) * Math.PI * 2;
      const rBase = 0.1 + ((i * 19) % 12) * 0.058;
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s < 10; s++) {
        const t = s / 9;
        const ang = baseAngle + t * (1.5 + ((i % 5) * 0.42));
        const r = rBase * (0.55 + 0.48 * Math.sin(t * Math.PI)) + Math.sin(t * 10 + i) * 0.04;
        const y = 0.01 + 0.28 * Math.sin(t * Math.PI) + Math.cos(t * 8 + i) * 0.032;
        pts.push(new THREE.Vector3(r * Math.cos(ang), y, r * Math.sin(ang)));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      curves.push(new THREE.TubeGeometry(curve, 24, 0.0135, 7, false));
    }
    return curves;
  }, []);

  // Curved organic carrot & capsicum strips instead of sharp boxes
  const curvedVeggies = useMemo(() => {
    const carrots: THREE.TubeGeometry[] = [];
    const capsicums: THREE.TubeGeometry[] = [];
    const springOnions: Array<{ pos: [number, number, number] }> = [];

    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.25;
      const r = 0.18 + ((i * 7) % 10) * 0.05;
      const y = 0.24 + (i % 4) * 0.03;
      const cx = r * Math.cos(a);
      const cz = r * Math.sin(a);
      const dx = Math.cos(a + 1.2) * 0.11;
      const dz = Math.sin(a + 1.2) * 0.11;

      const cCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cx - dx, y - 0.015, cz - dz),
        new THREE.Vector3(cx, y + 0.025, cz),
        new THREE.Vector3(cx + dx, y - 0.01, cz + dz),
      ]);
      carrots.push(new THREE.TubeGeometry(cCurve, 8, 0.012, 6, false));

      const pAngle = a + 0.65;
      const px = r * Math.cos(pAngle);
      const pz = r * Math.sin(pAngle);
      const pdx = Math.cos(pAngle + 1.4) * 0.12;
      const pdz = Math.sin(pAngle + 1.4) * 0.12;
      const pCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(px - pdx, y - 0.01, pz - pdz),
        new THREE.Vector3(px, y + 0.03, pz),
        new THREE.Vector3(px + pdx, y, pz + pdz),
      ]);
      capsicums.push(new THREE.TubeGeometry(pCurve, 8, 0.016, 6, false));

      springOnions.push({
        pos: [r * 0.85 * Math.cos(a + 1.7), 0.31 + (i % 3) * 0.035, r * 0.85 * Math.sin(a + 1.7)],
      });
    }
    return { carrots, capsicums, springOnions };
  }, []);

  // Lifted strands held by chopsticks with realistic gravity drape
  const liftedNoodles = useMemo(() => {
    const list: THREE.TubeGeometry[] = [];
    for (let i = 0; i < 11; i++) {
      const spreadX = (i - 5) * 0.024;
      const spreadZ = ((i % 3) - 1) * 0.032;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(spreadX * 1.9, 0.22, spreadZ * 1.9),
        new THREE.Vector3(spreadX * 1.3 + 0.04, 0.62, spreadZ * 1.2 + 0.02),
        new THREE.Vector3(spreadX * 0.7 - 0.03, 0.98, spreadZ * 0.7 - 0.02),
        new THREE.Vector3(spreadX * 0.32, 1.26, spreadZ * 0.32),
        new THREE.Vector3(spreadX * 0.8 + 0.04, 1.02, spreadZ * 0.8 + 0.04),
      ]);
      list.push(new THREE.TubeGeometry(curve, 28, 0.013, 7, false));
    }
    return list;
  }, []);

  const chickenPieces = useMemo(
    () =>
      hasChicken
        ? Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + 0.4;
            const r = 0.22 + (i % 3) * 0.16;
            return {
              geo: makeDisplacedBlobGeo(0.095, i * 3.1, 2, 0.26),
              pos: [r * Math.cos(a), 0.3 + (i % 3) * 0.035, r * Math.sin(a)] as [number, number, number],
              rot: [i * 0.5, a, i * 0.3] as [number, number, number],
            };
          })
        : [],
    [hasChicken]
  );

  const eggPieces = useMemo(
    () =>
      hasEgg
        ? Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2 + 0.9;
            const r = 0.18 + (i % 4) * 0.12;
            return {
              geo: makeDisplacedBlobGeo(0.068, i * 4.7, 2, 0.3),
              pos: [r * Math.cos(a), 0.29 + (i % 3) * 0.03, r * Math.sin(a)] as [number, number, number],
              rot: [i * 0.4, a, i * 0.6] as [number, number, number],
            };
          })
        : [],
    [hasEgg]
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y += delta * autoRotateSpeed;
    }
    if (liftedGroupRef.current && !reducedMotion) {
      liftedGroupRef.current.position.y = Math.sin(t * 1.45) * 0.055;
      liftedGroupRef.current.rotation.z = Math.sin(t * 1.1) * 0.025;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Matte dark charcoal & royal gold rim ceramic bowl */}
      <mesh geometry={bowlGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#101722"
          map={ceramicTex?.map}
          bumpMap={ceramicTex?.bumpMap}
          bumpScale={0.015}
          roughnessMap={ceramicTex?.roughnessMap}
          roughness={0.35}
          metalness={0.14}
          clearcoat={0.55}
          clearcoatRoughness={0.22}
        />
      </mesh>
      <mesh position={[0, 0.29, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.035, 0.012, 12, 64]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.94} roughness={0.16} />
      </mesh>

      {/* Photometric sculpted 3D food bed mapped with real dish photography & oil relief */}
      <SculptedFoodDome
        imagePath={VARIANT_IMAGE[variant]}
        radius={0.89}
        height={0.3}
        yOffset={0.07}
        bumpScale={0.052}
        clearcoat={0.85}
        cropScale={0.56}
      />

      {/* Individual curly stir-fried noodles */}
      <group position={[0, explodeFactor * 0.22, 0]}>
        {noodleCurves.map((geo, idx) => (
          <mesh key={idx} geometry={geo} castShadow>
            <meshPhysicalMaterial
              color={idx % 3 === 0 ? "#E3AE48" : idx % 3 === 1 ? "#CC8E32" : "#B57824"}
              map={noodleTex?.map}
              bumpMap={noodleTex?.bumpMap}
              bumpScale={0.014}
              roughnessMap={noodleTex?.roughnessMap}
              roughness={0.22}
              clearcoat={0.88}
              clearcoatRoughness={0.12}
            />
          </mesh>
        ))}
      </group>

      {/* Organic curved carrots, capsicum & spring onions */}
      <group position={[0, explodeFactor * 0.48, 0]}>
        {curvedVeggies.carrots.map((geo, i) => (
          <mesh key={`c-${i}`} geometry={geo} castShadow>
            <meshPhysicalMaterial color="#EB5214" roughness={0.26} clearcoat={0.65} />
          </mesh>
        ))}
        {curvedVeggies.capsicums.map((geo, i) => (
          <mesh key={`p-${i}`} geometry={geo} castShadow>
            <meshPhysicalMaterial color="#238434" roughness={0.22} clearcoat={0.75} />
          </mesh>
        ))}
        {curvedVeggies.springOnions.map((v, i) => (
          <mesh key={`so-${i}`} position={v.pos} rotation={[Math.PI / 2, 0, i]}>
            <torusGeometry args={[0.026, 0.008, 8, 16]} />
            <meshPhysicalMaterial color="#58B847" roughness={0.3} clearcoat={0.45} />
          </mesh>
        ))}
      </group>

      {/* Organic charred chicken strips */}
      <group position={[0, explodeFactor * 0.56, 0]}>
        {chickenPieces.map((c, i) => (
          <mesh key={`chk-${i}`} geometry={c.geo} position={c.pos} rotation={c.rot} castShadow>
            <meshPhysicalMaterial
              color="#9B3918"
              map={chickenTex?.map}
              bumpMap={chickenTex?.bumpMap}
              bumpScale={0.022}
              roughnessMap={chickenTex?.roughnessMap}
              roughness={0.24}
              clearcoat={0.82}
              clearcoatRoughness={0.14}
            />
          </mesh>
        ))}
      </group>

      {/* Organic scrambled egg curds */}
      <group position={[0, explodeFactor * 0.5, 0]}>
        {eggPieces.map((e, i) => (
          <mesh key={`egg-${i}`} geometry={e.geo} position={e.pos} rotation={e.rot} castShadow>
            <meshPhysicalMaterial
              color="#F5C33B"
              map={omeletteTex?.map}
              bumpMap={omeletteTex?.bumpMap}
              bumpScale={0.018}
              roughness={0.34}
              clearcoat={0.5}
            />
          </mesh>
        ))}
      </group>

      {/* Lifted noodles & tapered rosewood chopsticks with gold caps */}
      {withChopsticks && (
        <group ref={liftedGroupRef} position={[0, explodeFactor * 0.3, 0]}>
          {liftedNoodles.map((geo, idx) => (
            <mesh key={`lift-${idx}`} geometry={geo} castShadow>
              <meshPhysicalMaterial
                color="#E5B34E"
                map={noodleTex?.map}
                bumpMap={noodleTex?.bumpMap}
                bumpScale={0.012}
                roughness={0.18}
                clearcoat={0.92}
                clearcoatRoughness={0.1}
              />
            </mesh>
          ))}

          <group position={[0.45, 1.48, 0.1]} rotation={[0.18, 0.25, -0.58]}>
            <mesh position={[0, 0, 0.045]} castShadow>
              <cylinderGeometry args={[0.011, 0.028, 1.85, 16]} />
              <meshStandardMaterial
                color="#26150E"
                map={woodTex?.map}
                bumpMap={woodTex?.bumpMap}
                bumpScale={0.01}
                roughness={0.36}
              />
            </mesh>
            <mesh position={[0, 0.82, 0.045]}>
              <cylinderGeometry args={[0.026, 0.028, 0.22, 16]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.94} roughness={0.18} />
            </mesh>

            <mesh position={[0.04, 0.04, -0.045]} rotation={[0.06, 0, 0.05]} castShadow>
              <cylinderGeometry args={[0.011, 0.028, 1.85, 16]} />
              <meshStandardMaterial
                color="#26150E"
                map={woodTex?.map}
                bumpMap={woodTex?.bumpMap}
                bumpScale={0.01}
                roughness={0.36}
              />
            </mesh>
            <mesh position={[0.08, 0.86, -0.045]} rotation={[0.06, 0, 0.05]}>
              <cylinderGeometry args={[0.026, 0.028, 0.22, 16]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.94} roughness={0.18} />
            </mesh>
          </group>
        </group>
      )}

      {particleCount > 0 && (
        <SteamParticles count={particleCount} originY={0.34} spread={0.55} />
      )}
    </group>
  );
}
