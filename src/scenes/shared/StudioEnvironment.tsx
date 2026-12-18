"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Procedural HDR studio environment using Three.js Lightformers.
 * Provides warm golden rim highlights and deep midnight navy fill without external HDR downloads.
 */
export function StudioEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#03070D"]} />
      {/* Warm gold key overhead */}
      <Lightformer
        form="rect"
        intensity={3.2}
        color="#FFD166"
        scale={[6, 3, 1]}
        position={[3, 4.5, 2]}
        target={[0, 0, 0]}
      />
      {/* Warm orange wok rim light */}
      <Lightformer
        form="circle"
        intensity={2.6}
        color="#FF8214"
        scale={[3.5, 3.5, 1]}
        position={[-4, 1.8, -2.5]}
        target={[0, 0, 0]}
      />
      {/* Cream soft specular strip for glossy sauce & oil sheen */}
      <Lightformer
        form="ring"
        intensity={1.8}
        color="#FFF5DF"
        scale={[4, 4, 1]}
        position={[0, 5, -3]}
        target={[0, 0, 0]}
      />
      {/* Subtle midnight blue bounce */}
      <Lightformer
        form="rect"
        intensity={0.9}
        color="#1B3B6F"
        scale={[8, 4, 1]}
        position={[0, -3, 3]}
        target={[0, 0, 0]}
      />
    </Environment>
  );
}
