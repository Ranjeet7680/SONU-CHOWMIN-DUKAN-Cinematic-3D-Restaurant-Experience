"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { FoodModelKind } from "@/data/menu";
import { ChowminBowlModel } from "@/scenes/ChowminScene/ChowminBowlModel";
import { EggRollAssembly } from "@/scenes/RollScene/EggRollAssembly";
import { IngredientExplosion } from "@/scenes/FoodShowcase/IngredientExplosion";
import { SteamParticles } from "@/scenes/shared/SteamParticles";
import { GoldenParticles } from "@/scenes/shared/GoldenParticles";
import { StudioEnvironment } from "@/scenes/shared/StudioEnvironment";
import { flameVertexShader, flameFragmentShader } from "@/shaders/flameShader";

interface FoodSceneProps {
  modelKind: FoodModelKind;
  transitionState: "idle" | "switching";
  particleScale: number;
  reducedMotion: boolean;
}

function DishAnimationRig({
  modelKind,
  transitionState,
  particleScale,
  reducedMotion,
}: FoodSceneProps) {
  const outerRef = useRef<THREE.Group>(null);
  const fallingGroupRef = useRef<THREE.Group>(null);
  const chilliPiecesRef = useRef<THREE.Group>(null);
  const manchurianBallsRef = useRef<THREE.Group>(null);
  const flameRef = useRef<THREE.ShaderMaterial>(null);

  const flameUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  const bowlGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.001, -0.4),
      new THREE.Vector2(0.52, -0.4),
      new THREE.Vector2(0.7, -0.2),
      new THREE.Vector2(0.95, 0.12),
      new THREE.Vector2(1.04, 0.28),
      new THREE.Vector2(0.99, 0.3),
      new THREE.Vector2(0.84, 0.08),
      new THREE.Vector2(0.58, -0.2),
      new THREE.Vector2(0.001, -0.28),
    ];
    return new THREE.LatheGeometry(pts, 44);
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (outerRef.current) {
      const targetScale = transitionState === "switching" ? 0.78 : 1;
      const s = THREE.MathUtils.lerp(outerRef.current.scale.x, targetScale, Math.min(1, delta * 8));
      outerRef.current.scale.setScalar(s);
      if (!reducedMotion && transitionState === "switching") {
        outerRef.current.rotation.y += delta * 2.2;
      }
    }

    // Animated falling egg / chicken / garnish pieces
    if (fallingGroupRef.current && !reducedMotion) {
      fallingGroupRef.current.children.forEach((child, idx) => {
        const cycle = (t * 0.65 + idx * 0.18) % 1;
        child.position.y = 0.85 - cycle * 0.58;
        child.rotation.x += delta * 1.4;
        child.rotation.z += delta * 0.9;
      });
    }

    // Suspended Chicken Chilli pieces & capsicum rotation
    if (chilliPiecesRef.current && !reducedMotion) {
      chilliPiecesRef.current.rotation.y += delta * 0.35;
      chilliPiecesRef.current.children.forEach((child, idx) => {
        child.position.y += Math.sin(t * 1.8 + idx) * 0.0015;
        child.rotation.x += delta * 0.45;
      });
    }

    // Individual Manchurian ball rotations
    if (manchurianBallsRef.current && !reducedMotion) {
      manchurianBallsRef.current.children.forEach((ball, idx) => {
        ball.rotation.y += delta * (0.6 + (idx % 3) * 0.25);
        ball.rotation.x += delta * 0.3;
      });
    }

    if (flameRef.current && !reducedMotion) {
      flameRef.current.uniforms.uTime.value = t;
    }
  });

  const renderDish = () => {
    switch (modelKind) {
      case "bowl-veg-chowmin":
        return (
          <group>
            <ChowminBowlModel
              withChopsticks
              particleCount={Math.round(40 * particleScale)}
              reducedMotion={reducedMotion}
            />
            <IngredientExplosion intensity={0.75} reducedMotion={reducedMotion} />
          </group>
        );

      case "bowl-egg-chowmin":
        return (
          <group>
            <ChowminBowlModel
              withChopsticks={false}
              particleCount={Math.round(36 * particleScale)}
              reducedMotion={reducedMotion}
            />
            {/* Falling scrambled egg pieces */}
            <group ref={fallingGroupRef}>
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                const r = 0.14 + (i % 4) * 0.13;
                return (
                  <mesh key={i} position={[r * Math.cos(a), 0.55, r * Math.sin(a)]}>
                    <dodecahedronGeometry args={[0.075, 0]} />
                    <meshPhysicalMaterial
                      color="#F7C73B"
                      roughness={0.28}
                      clearcoat={0.7}
                    />
                  </mesh>
                );
              })}
            </group>
          </group>
        );

      case "bowl-chicken-chowmin":
        return (
          <group>
            <ChowminBowlModel
              withChopsticks
              particleCount={Math.round(38 * particleScale)}
              reducedMotion={reducedMotion}
            />
            {/* Grilled chicken pieces & slow-motion sauce droplets */}
            <group ref={fallingGroupRef}>
              {Array.from({ length: 10 }, (_, i) => {
                const a = (i / 10) * Math.PI * 2;
                const r = 0.18 + (i % 3) * 0.15;
                return (
                  <mesh key={i} position={[r * Math.cos(a), 0.55, r * Math.sin(a)]}>
                    <boxGeometry args={[0.13, 0.065, 0.08]} />
                    <meshPhysicalMaterial
                      color="#983F1D"
                      roughness={0.22}
                      clearcoat={0.8}
                    />
                  </mesh>
                );
              })}
            </group>
            <IngredientExplosion
              intensity={0.85}
              includeChicken
              reducedMotion={reducedMotion}
            />
          </group>
        );

      case "bowl-special-veg":
      case "bowl-special-non-veg":
        return (
          <group>
            <ChowminBowlModel
              withChopsticks
              explodeFactor={0.35}
              particleCount={Math.round(44 * particleScale)}
              reducedMotion={reducedMotion}
            />
            <IngredientExplosion
              intensity={1.15}
              includeChicken={modelKind === "bowl-special-non-veg"}
              includeEgg={modelKind === "bowl-special-non-veg"}
              reducedMotion={reducedMotion}
            />
          </group>
        );

      case "roll-veg":
        return (
          <group>
            <EggRollAssembly assemblyProgress={0.82} reducedMotion={reducedMotion} />
            <SteamParticles count={Math.round(22 * particleScale)} originY={0.25} spread={0.4} />
          </group>
        );

      case "roll-egg":
        return (
          <group>
            <EggRollAssembly assemblyProgress={0.72} reducedMotion={reducedMotion} />
            <IngredientExplosion intensity={0.65} includeEgg reducedMotion={reducedMotion} />
          </group>
        );

      case "roll-lachha-egg":
      case "roll-lachha-60":
        return (
          <group>
            {/* Separated slow-motion flaky layers */}
            <EggRollAssembly assemblyProgress={0.48} reducedMotion={reducedMotion} />
            <SteamParticles count={Math.round(24 * particleScale)} originY={0.28} spread={0.45} />
          </group>
        );

      case "roll-chicken-egg":
        return (
          <group>
            <EggRollAssembly assemblyProgress={0.65} reducedMotion={reducedMotion} />
            <IngredientExplosion
              intensity={0.8}
              includeChicken
              includeEgg
              reducedMotion={reducedMotion}
            />
          </group>
        );

      case "starter-chicken-chilli":
        return (
          <group>
            <mesh geometry={bowlGeo} castShadow receiveShadow>
              <meshPhysicalMaterial
                color="#091322"
                roughness={0.26}
                metalness={0.2}
                clearcoat={0.6}
              />
            </mesh>
            {/* Glossy red sauce base */}
            <mesh position={[0, 0.04, 0]} scale={[1, 0.25, 1]}>
              <sphereGeometry args={[0.74, 24, 16]} />
              <meshPhysicalMaterial
                color="#7E0C08"
                roughness={0.08}
                clearcoat={1}
                clearcoatRoughness={0.05}
              />
            </mesh>
            {/* Suspended irregular fried chicken & capsicum */}
            <group ref={chilliPiecesRef}>
              {Array.from({ length: 14 }, (_, i) => {
                const a = (i / 14) * Math.PI * 2;
                const r = i < 4 ? 0.16 : 0.26 + (i % 4) * 0.12;
                const y = 0.24 + (i % 4) * 0.16;
                return (
                  <mesh
                    key={i}
                    position={[r * Math.cos(a), y, r * Math.sin(a)]}
                    rotation={[i, a, i * 0.4]}
                    castShadow
                  >
                    <dodecahedronGeometry args={[0.12, 0]} />
                    <meshPhysicalMaterial
                      color="#9E1A0D"
                      roughness={0.14}
                      clearcoat={0.95}
                      clearcoatRoughness={0.08}
                    />
                  </mesh>
                );
              })}
              {Array.from({ length: 10 }, (_, i) => {
                const a = (i / 10) * Math.PI * 2 + 0.3;
                const r = 0.3 + (i % 3) * 0.14;
                return (
                  <mesh
                    key={`p-${i}`}
                    position={[r * Math.cos(a), 0.3 + (i % 3) * 0.14, r * Math.sin(a)]}
                    rotation={[0.4, a, 0.3]}
                  >
                    <boxGeometry args={[0.13, 0.025, 0.13]} />
                    <meshPhysicalMaterial
                      color={i % 2 === 0 ? "#248C34" : "#E6B8C9"}
                      roughness={0.22}
                      clearcoat={0.8}
                    />
                  </mesh>
                );
              })}
            </group>
            {/* Subtle fiery ember glow beneath */}
            <mesh position={[0, -0.45, 0]} rotation={[0, 0, 0]}>
              <planeGeometry args={[1.4, 0.65, 12, 12]} />
              <shaderMaterial
                ref={flameRef}
                vertexShader={flameVertexShader}
                fragmentShader={flameFragmentShader}
                uniforms={flameUniforms}
                transparent
                depthWrite={false}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            <SteamParticles count={Math.round(30 * particleScale)} originY={0.35} spread={0.5} color="#FFD8A8" />
          </group>
        );

      case "starter-manchurian":
        return (
          <group>
            <mesh geometry={bowlGeo} castShadow receiveShadow>
              <meshPhysicalMaterial
                color="#091322"
                roughness={0.26}
                metalness={0.2}
                clearcoat={0.6}
              />
            </mesh>
            <mesh position={[0, 0.06, 0]} scale={[1, 0.28, 1]}>
              <sphereGeometry args={[0.74, 24, 16]} />
              <meshPhysicalMaterial
                color="#3D1508"
                roughness={0.08}
                clearcoat={1}
                clearcoatRoughness={0.04}
              />
            </mesh>
            {/* Individually rotating Manchurian balls */}
            <group ref={manchurianBallsRef}>
              {[
                [0, 0.34, 0],
                [0.34, 0.22, 0.18],
                [-0.32, 0.22, 0.2],
                [0.14, 0.2, -0.35],
                [-0.34, 0.2, -0.2],
                [0.36, 0.18, -0.22],
                [0.18, 0.38, 0.24],
                [-0.16, 0.36, -0.18],
              ].map((pos, idx) => (
                <mesh key={idx} position={pos as [number, number, number]} castShadow>
                  <icosahedronGeometry args={[0.155, 2]} />
                  <meshPhysicalMaterial
                    color="#5E290F"
                    roughness={0.14}
                    clearcoat={0.95}
                    clearcoatRoughness={0.06}
                  />
                </mesh>
              ))}
            </group>
            {/* Falling spring onion garnish */}
            <group ref={fallingGroupRef}>
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                const r = 0.12 + (i % 4) * 0.12;
                return (
                  <mesh
                    key={i}
                    position={[r * Math.cos(a), 0.55, r * Math.sin(a)]}
                    rotation={[Math.PI / 2, 0, i]}
                  >
                    <torusGeometry args={[0.032, 0.011, 8, 16]} />
                    <meshStandardMaterial color="#4DC23C" roughness={0.32} />
                  </mesh>
                );
              })}
            </group>
            <SteamParticles count={Math.round(30 * particleScale)} originY={0.35} spread={0.48} />
          </group>
        );
    }
  };

  return (
    <group ref={outerRef}>
      {renderDish()}
      <GoldenParticles count={Math.round(24 * particleScale)} radius={2.2} />
    </group>
  );
}

export function FoodScene(props: FoodSceneProps) {
  return (
    <>
      <StudioEnvironment />
      <ambientLight intensity={0.48} />
      <spotLight
        position={[3.5, 5, 3.5]}
        angle={0.45}
        penumbra={0.68}
        intensity={4.5}
        color="#FFD166"
        castShadow
      />
      <pointLight position={[-3.2, 2, -2]} intensity={2.4} color="#FF8214" />

      <DishAnimationRig {...props} />

      <ContactShadows
        position={[0, -0.62, 0]}
        opacity={0.7}
        scale={5.2}
        blur={2.4}
        far={2.5}
      />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={!props.reducedMotion}
        autoRotateSpeed={0.85}
        minPolarAngle={0.55}
        maxPolarAngle={Math.PI / 1.95}
      />
    </>
  );
}
