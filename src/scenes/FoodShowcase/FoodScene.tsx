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
import { getFoodTextures } from "@/scenes/shared/foodTextures";
import { StarterDishModel } from "@/scenes/shared/StarterDishModel";
import { flameVertexShader, flameFragmentShader } from "@/shaders/flameShader";

interface FoodSceneProps {
  modelKind: FoodModelKind;
  transitionState: "idle" | "switching";
  particleScale: number;
  reducedMotion: boolean;
}

function createOrganicGeo(radius: number, seed: number, detail = 3, amp = 0.24): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n1 = Math.sin(x * 9.5 + seed) * Math.cos(y * 8.2 - seed * 0.6);
    const n2 = Math.sin(z * 14.3 + seed * 1.4) * 0.45;
    const s = 1 + (n1 + n2) * amp;
    pos.setXYZ(i, x * s, y * s * 0.85, z * s);
  }
  geo.computeVertexNormals();
  return geo;
}

function DishAnimationRig({
  modelKind,
  transitionState,
  particleScale,
  reducedMotion,
}: FoodSceneProps) {
  const outerRef = useRef<THREE.Group>(null);
  const fallingGroupRef = useRef<THREE.Group>(null);
  const flameRef = useRef<THREE.ShaderMaterial>(null);

  const flameUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const chickenTex = useMemo(() => getFoodTextures("chicken"), []);
  const omeletteTex = useMemo(() => getFoodTextures("omelette"), []);

  const eggCurdGeo = useMemo(() => createOrganicGeo(0.075, 9.1, 2, 0.28), []);
  const chickenStripGeo = useMemo(() => createOrganicGeo(0.085, 11.4, 2, 0.26), []);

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

    if (fallingGroupRef.current && !reducedMotion) {
      fallingGroupRef.current.children.forEach((child, idx) => {
        const cycle = (t * 0.65 + idx * 0.18) % 1;
        child.position.y = 0.85 - cycle * 0.58;
        child.rotation.x += delta * 1.4;
        child.rotation.z += delta * 0.9;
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
              variant="veg"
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
              variant="egg"
              withChopsticks={false}
              particleCount={Math.round(36 * particleScale)}
              reducedMotion={reducedMotion}
            />
            <group ref={fallingGroupRef}>
              {Array.from({ length: 10 }, (_, i) => {
                const a = (i / 10) * Math.PI * 2;
                const r = 0.14 + (i % 4) * 0.13;
                return (
                  <mesh key={i} geometry={eggCurdGeo} position={[r * Math.cos(a), 0.55, r * Math.sin(a)]}>
                    <meshPhysicalMaterial
                      color="#F7C73B"
                      map={omeletteTex?.map}
                      bumpMap={omeletteTex?.bumpMap}
                      bumpScale={0.018}
                      roughness={0.32}
                      clearcoat={0.6}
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
              variant="chicken"
              withChopsticks
              particleCount={Math.round(38 * particleScale)}
              reducedMotion={reducedMotion}
            />
            <group ref={fallingGroupRef}>
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2;
                const r = 0.18 + (i % 3) * 0.15;
                return (
                  <mesh key={i} geometry={chickenStripGeo} position={[r * Math.cos(a), 0.55, r * Math.sin(a)]}>
                    <meshPhysicalMaterial
                      color="#983F1D"
                      map={chickenTex?.map}
                      bumpMap={chickenTex?.bumpMap}
                      bumpScale={0.02}
                      roughness={0.22}
                      clearcoat={0.85}
                    />
                  </mesh>
                );
              })}
            </group>
            <IngredientExplosion intensity={0.85} includeChicken reducedMotion={reducedMotion} />
          </group>
        );

      case "bowl-special-veg":
      case "bowl-special-non-veg":
        return (
          <group>
            <ChowminBowlModel
              variant={modelKind === "bowl-special-non-veg" ? "special-non-veg" : "special-veg"}
              withChopsticks
              explodeFactor={0.32}
              particleCount={Math.round(44 * particleScale)}
              reducedMotion={reducedMotion}
            />
            <IngredientExplosion
              intensity={1.1}
              includeChicken={modelKind === "bowl-special-non-veg"}
              includeEgg={modelKind === "bowl-special-non-veg"}
              reducedMotion={reducedMotion}
            />
          </group>
        );

      case "roll-veg":
        return (
          <group>
            <EggRollAssembly
              assemblyProgress={0.84}
              hasEgg={false}
              hasChicken={false}
              isLachha={false}
              imagePath="/images/veg-roll.jpg"
              reducedMotion={reducedMotion}
            />
            <SteamParticles count={Math.round(22 * particleScale)} originY={0.25} spread={0.4} />
          </group>
        );

      case "roll-egg":
        return (
          <group>
            <EggRollAssembly
              assemblyProgress={0.74}
              hasEgg
              hasChicken={false}
              isLachha={false}
              imagePath="/images/egg-roll.jpg"
              reducedMotion={reducedMotion}
            />
            <IngredientExplosion intensity={0.65} includeEgg reducedMotion={reducedMotion} />
          </group>
        );

      case "roll-lachha-egg":
      case "roll-lachha-60":
        return (
          <group>
            <EggRollAssembly
              assemblyProgress={0.52}
              hasEgg
              hasChicken={false}
              isLachha
              imagePath={
                modelKind === "roll-lachha-60"
                  ? "/images/lachha-egg-roll-60.jpg"
                  : "/images/lachha-egg-roll.jpg"
              }
              reducedMotion={reducedMotion}
            />
            <SteamParticles count={Math.round(24 * particleScale)} originY={0.28} spread={0.45} />
          </group>
        );

      case "roll-chicken-egg":
        return (
          <group>
            <EggRollAssembly
              assemblyProgress={0.68}
              hasEgg
              hasChicken
              isLachha={false}
              imagePath="/images/chicken-egg-roll.jpg"
              reducedMotion={reducedMotion}
            />
            <IngredientExplosion intensity={0.8} includeChicken includeEgg reducedMotion={reducedMotion} />
          </group>
        );

      case "starter-chicken-chilli":
        return (
          <group>
            <StarterDishModel
              kind="starter-chicken-chilli"
              particleCount={Math.round(30 * particleScale)}
              animateMotion={!reducedMotion}
            />
            <mesh position={[0, -0.45, 0]}>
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
          </group>
        );

      case "starter-manchurian":
        return (
          <StarterDishModel
            kind="starter-manchurian"
            particleCount={Math.round(30 * particleScale)}
            animateMotion={!reducedMotion}
          />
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
      <pointLight position={[-3.2, 2, -2]} intensity={2.4} color="#D93824" />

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
