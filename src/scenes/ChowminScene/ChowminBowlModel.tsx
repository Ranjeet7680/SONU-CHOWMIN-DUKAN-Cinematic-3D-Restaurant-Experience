"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SteamParticles } from "@/scenes/shared/SteamParticles";
import { getFoodTextures } from "@/scenes/shared/foodTextures";

interface ChowminBowlModelProps {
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

export function ChowminBowlModel({
  withChopsticks = true,
  particleCount = 46,
  autoRotateSpeed = 0.22,
  reducedMotion = false,
  explodeFactor = 0,
}: ChowminBowlModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const liftedGroupRef = useRef<THREE.Group>(null);

  const bowlGeo = useMemo(() => new THREE.LatheGeometry(createBowlProfile(), 48), []);
  const noodleTex = useMemo(() => getFoodTextures("noodle"), []);
  const ceramicTex = useMemo(() => getFoodTextures("ceramic"), []);

  // Base tangled noodles inside the bowl
  const noodleCurves = useMemo(() => {
    const curves: THREE.TubeGeometry[] = [];
    const total = 38;
    for (let i = 0; i < total; i++) {
      const baseAngle = (i / total) * Math.PI * 2;
      const rBase = 0.14 + ((i * 19) % 10) * 0.062;
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s < 8; s++) {
        const t = s / 7;
        const ang = baseAngle + t * (1.3 + ((i % 5) * 0.35));
        const r = rBase * (0.58 + 0.45 * Math.sin(t * Math.PI));
        const y = 0.02 + 0.26 * Math.sin(t * Math.PI) + (((i + s) % 3) - 1) * 0.035;
        pts.push(new THREE.Vector3(r * Math.cos(ang), y, r * Math.sin(ang)));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      curves.push(new THREE.TubeGeometry(curve, 22, 0.021, 7, false));
    }
    return curves;
  }, []);

  // Lifted strands held by chopsticks with natural gravity sag
  const liftedNoodles = useMemo(() => {
    const list: THREE.TubeGeometry[] = [];
    for (let i = 0; i < 9; i++) {
      const spreadX = (i - 4) * 0.032;
      const spreadZ = ((i % 3) - 1) * 0.038;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(spreadX * 1.8, 0.24, spreadZ * 1.8),
        new THREE.Vector3(spreadX * 1.3 + 0.05, 0.62, spreadZ * 1.2 + 0.03),
        new THREE.Vector3(spreadX * 0.8 - 0.03, 0.96, spreadZ * 0.7 - 0.02),
        new THREE.Vector3(spreadX * 0.35, 1.26, spreadZ * 0.35),
        new THREE.Vector3(spreadX * 0.7 + 0.04, 1.05, spreadZ * 0.8 + 0.05),
      ]);
      list.push(new THREE.TubeGeometry(curve, 26, 0.019, 7, false));
    }
    return list;
  }, []);

  const veggies = useMemo(() => {
    const carrots: Array<{ pos: [number, number, number]; rot: [number, number, number] }> = [];
    const capsicum: Array<{ pos: [number, number, number]; rot: [number, number, number] }> = [];
    const cabbage: Array<{ pos: [number, number, number]; rot: [number, number, number] }> = [];
    const springOnions: Array<{ pos: [number, number, number] }> = [];

    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2;
      const r = 0.16 + ((i * 7) % 10) * 0.054;
      carrots.push({
        pos: [r * Math.cos(a), 0.24 + (i % 4) * 0.035, r * Math.sin(a)],
        rot: [0.3 * (i % 3), a, 0.4],
      });
      capsicum.push({
        pos: [r * Math.cos(a + 0.5), 0.22 + ((i + 1) % 4) * 0.035, r * Math.sin(a + 0.5)],
        rot: [0.5, a + 1.1, 0.2],
      });
      cabbage.push({
        pos: [r * Math.cos(a + 1.0), 0.2 + ((i + 2) % 4) * 0.03, r * Math.sin(a + 1.0)],
        rot: [0.2, a + 2.0, 0.6],
      });
      springOnions.push({
        pos: [r * 0.85 * Math.cos(a + 1.7), 0.30 + (i % 3) * 0.04, r * 0.85 * Math.sin(a + 1.7)],
      });
    }
    return { carrots, capsicum, cabbage, springOnions };
  }, []);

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
      {/* Matte dark charcoal & gold rim ceramic bowl */}
      <mesh geometry={bowlGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#101826"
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
      {/* Subtle gold rim accent */}
      <mesh position={[0, 0.29, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.035, 0.012, 12, 64]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.92} roughness={0.18} />
      </mesh>

      {/* Noodle bed */}
      <mesh position={[0, 0.05, 0]} scale={[1, 0.42, 1]} receiveShadow>
        <sphereGeometry args={[0.78, 28, 20]} />
        <meshPhysicalMaterial
          color="#B58234"
          roughness={0.34}
          clearcoat={0.45}
          clearcoatRoughness={0.25}
        />
      </mesh>

      {/* Individual stir-fried noodles */}
      <group position={[0, explodeFactor * 0.22, 0]}>
        {noodleCurves.map((geo, idx) => (
          <mesh key={idx} geometry={geo} castShadow>
            <meshPhysicalMaterial
              color={idx % 3 === 0 ? "#E3AE48" : "#C98D32"}
              map={noodleTex?.map}
              bumpMap={noodleTex?.bumpMap}
              bumpScale={0.012}
              roughnessMap={noodleTex?.roughnessMap}
              roughness={0.24}
              clearcoat={0.8}
              clearcoatRoughness={0.14}
            />
          </mesh>
        ))}
      </group>

      {/* Shredded carrots, capsicum, cabbage, spring onions */}
      <group position={[0, explodeFactor * 0.48, 0]}>
        {veggies.carrots.map((v, i) => (
          <mesh key={`c-${i}`} position={v.pos} rotation={v.rot} castShadow>
            <boxGeometry args={[0.032, 0.024, 0.22]} />
            <meshPhysicalMaterial color="#F25C19" roughness={0.28} clearcoat={0.5} />
          </mesh>
        ))}
        {veggies.capsicum.map((v, i) => (
          <mesh key={`p-${i}`} position={v.pos} rotation={v.rot} castShadow>
            <boxGeometry args={[0.042, 0.024, 0.19]} />
            <meshPhysicalMaterial color="#278E38" roughness={0.26} clearcoat={0.65} />
          </mesh>
        ))}
        {veggies.cabbage.map((v, i) => (
          <mesh key={`cb-${i}`} position={v.pos} rotation={v.rot}>
            <boxGeometry args={[0.06, 0.015, 0.15]} />
            <meshPhysicalMaterial color="#BFD49A" roughness={0.38} clearcoat={0.3} />
          </mesh>
        ))}
        {veggies.springOnions.map((v, i) => (
          <mesh key={`so-${i}`} position={v.pos} rotation={[Math.PI / 2, 0, i]}>
            <torusGeometry args={[0.026, 0.009, 8, 16]} />
            <meshStandardMaterial color="#58B847" roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Lifted noodles & brushed gold-tipped chopsticks */}
      {withChopsticks && (
        <group ref={liftedGroupRef} position={[0, explodeFactor * 0.3, 0]}>
          {liftedNoodles.map((geo, idx) => (
            <mesh key={`lift-${idx}`} geometry={geo} castShadow>
              <meshPhysicalMaterial
                color="#E1AF4C"
                roughness={0.2}
                clearcoat={0.85}
                clearcoatRoughness={0.12}
              />
            </mesh>
          ))}

          {/* Chopstick pair */}
          <group position={[0.45, 1.48, 0.1]} rotation={[0.18, 0.25, -0.58]}>
            <mesh position={[0, 0, 0.045]} castShadow>
              <cylinderGeometry args={[0.014, 0.028, 1.85, 14]} />
              <meshStandardMaterial color="#18120E" roughness={0.32} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0.82, 0.045]}>
              <cylinderGeometry args={[0.026, 0.028, 0.22, 14]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.92} roughness={0.2} />
            </mesh>

            <mesh position={[0.04, 0.04, -0.045]} rotation={[0.06, 0, 0.05]} castShadow>
              <cylinderGeometry args={[0.014, 0.028, 1.85, 14]} />
              <meshStandardMaterial color="#18120E" roughness={0.32} metalness={0.2} />
            </mesh>
            <mesh position={[0.08, 0.86, -0.045]} rotation={[0.06, 0, 0.05]}>
              <cylinderGeometry args={[0.026, 0.028, 0.22, 14]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.92} roughness={0.2} />
            </mesh>
          </group>
        </group>
      )}

      {/* Rising steam particles */}
      {particleCount > 0 && (
        <SteamParticles count={particleCount} originY={0.34} spread={0.55} />
      )}
    </group>
  );
}
