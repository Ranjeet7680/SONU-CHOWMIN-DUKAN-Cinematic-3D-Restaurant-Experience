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
import { SculptedFoodDome } from "@/scenes/shared/SculptedFoodDome";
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
  const chilliPiecesRef = useRef<THREE.Group>(null);
  const manchurianBallsRef = useRef<THREE.Group>(null);
  const flameRef = useRef<THREE.ShaderMaterial>(null);

  const flameUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const ceramicTex = useMemo(() => getFoodTextures("ceramic"), []);
  const chickenTex = useMemo(() => getFoodTextures("chicken"), []);
  const manchurianTex = useMemo(() => getFoodTextures("manchurian"), []);
  const omeletteTex = useMemo(() => getFoodTextures("omelette"), []);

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
    return new THREE.LatheGeometry(pts, 52);
  }, []);

  const chilliGeos = useMemo(
    () => Array.from({ length: 14 }, (_, i) => createOrganicGeo(0.125, i * 2.3 + 1, 3, 0.25)),
    []
  );
  const manchurianGeos = useMemo(
    () => Array.from({ length: 8 }, (_, i) => createOrganicGeo(0.155, i * 3.1 + 5, 3, 0.13)),
    []
  );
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

    if (chilliPiecesRef.current && !reducedMotion) {
      chilliPiecesRef.current.rotation.y += delta * 0.35;
      chilliPiecesRef.current.children.forEach((child, idx) => {
        child.position.y += Math.sin(t * 1.8 + idx) * 0.0015;
        child.rotation.x += delta * 0.45;
      });
    }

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
            <mesh geometry={bowlGeo} castShadow receiveShadow>
              <meshPhysicalMaterial
                color="#101722"
                map={ceramicTex?.map}
                bumpMap={ceramicTex?.bumpMap}
                bumpScale={0.015}
                roughness={0.28}
                metalness={0.18}
                clearcoat={0.6}
              />
            </mesh>
            <mesh position={[0, 0.29, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.015, 0.012, 12, 56]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.94} roughness={0.18} />
            </mesh>

            {/* Photometric sculpted chilli-sauce & glazed chicken bed */}
            <SculptedFoodDome
              imagePath="/images/chicken-chilli.jpg"
              radius={0.86}
              height={0.28}
              yOffset={0.07}
              bumpScale={0.055}
              clearcoat={0.96}
              cropScale={0.54}
            />

            {/* Organic crispy fried chicken nuggets + curved capsicum & onion rings */}
            <group ref={chilliPiecesRef}>
              {chilliGeos.map((geo, i) => {
                const a = (i / chilliGeos.length) * Math.PI * 2;
                const r = i < 4 ? 0.16 : 0.26 + (i % 4) * 0.12;
                const y = 0.24 + (i % 4) * 0.15;
                return (
                  <mesh
                    key={i}
                    geometry={geo}
                    position={[r * Math.cos(a), y, r * Math.sin(a)]}
                    rotation={[i, a, i * 0.4]}
                    castShadow
                  >
                    <meshPhysicalMaterial
                      color="#A61D0E"
                      map={chickenTex?.map}
                      bumpMap={chickenTex?.bumpMap}
                      bumpScale={0.024}
                      roughnessMap={chickenTex?.roughnessMap}
                      roughness={0.14}
                      clearcoat={1}
                      clearcoatRoughness={0.06}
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
                    {i % 2 === 0 ? (
                      <torusGeometry args={[0.085, 0.014, 8, 18, Math.PI * 1.2]} />
                    ) : (
                      <torusGeometry args={[0.075, 0.012, 8, 18]} />
                    )}
                    <meshPhysicalMaterial
                      color={i % 2 === 0 ? "#248C34" : "#E6B8C9"}
                      roughness={0.2}
                      clearcoat={0.85}
                    />
                  </mesh>
                );
              })}
            </group>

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
            <SteamParticles count={Math.round(30 * particleScale)} originY={0.35} spread={0.5} color="#FFD8A8" />
          </group>
        );

      case "starter-manchurian":
        return (
          <group>
            <mesh geometry={bowlGeo} castShadow receiveShadow>
              <meshPhysicalMaterial
                color="#101722"
                map={ceramicTex?.map}
                bumpMap={ceramicTex?.bumpMap}
                bumpScale={0.015}
                roughness={0.28}
                metalness={0.18}
                clearcoat={0.6}
              />
            </mesh>
            <mesh position={[0, 0.29, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.015, 0.012, 12, 56]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.94} roughness={0.18} />
            </mesh>

            <SculptedFoodDome
              imagePath="/images/manchurian.jpg"
              radius={0.86}
              height={0.28}
              yOffset={0.07}
              bumpScale={0.052}
              clearcoat={0.96}
              cropScale={0.54}
            />

            {/* Organic bumpy Manchurian balls coated in glossy soy-garlic glaze */}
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
                <mesh
                  key={idx}
                  geometry={manchurianGeos[idx]}
                  position={pos as [number, number, number]}
                  castShadow
                >
                  <meshPhysicalMaterial
                    color="#63290E"
                    map={manchurianTex?.map}
                    bumpMap={manchurianTex?.bumpMap}
                    bumpScale={0.025}
                    roughnessMap={manchurianTex?.roughnessMap}
                    roughness={0.12}
                    clearcoat={1}
                    clearcoatRoughness={0.05}
                  />
                </mesh>
              ))}
            </group>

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
                    <meshPhysicalMaterial color="#4DC23C" roughness={0.3} clearcoat={0.5} />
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
