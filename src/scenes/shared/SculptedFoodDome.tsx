"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useDishPhotoMaps } from "@/scenes/shared/useDishPhotoTexture";

interface SculptedFoodDomeProps {
  imagePath: string;
  radius?: number;
  height?: number;
  yOffset?: number;
  bumpScale?: number;
  clearcoat?: number;
  cropScale?: number;
}

/**
 * High-subdivision sculpted 3D food dome textured with real dish photography
 * plus luminance-derived bump and oil-roughness maps.
 */
export function SculptedFoodDome({
  imagePath,
  radius = 0.88,
  height = 0.34,
  yOffset = 0.08,
  bumpScale = 0.048,
  clearcoat = 0.88,
  cropScale = 0.56,
}: SculptedFoodDomeProps) {
  const photoMaps = useDishPhotoMaps(imagePath, cropScale);

  const domeGeo = useMemo(() => {
    const radialSegs = 64;
    const ringSegs = 32;
    const geo = new THREE.CircleGeometry(radius, radialSegs);
    // Replace flat circle with multi-ring polar grid for smooth 3D dome + organic ridges
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let rIdx = 0; rIdx <= ringSegs; rIdx++) {
      const rn = rIdx / ringSegs; // 0 center .. 1 rim
      const r = rn * radius;
      for (let aIdx = 0; aIdx <= radialSegs; aIdx++) {
        const an = aIdx / radialSegs;
        const theta = an * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const x = r * cosT;
        const z = r * sinT;

        // Smooth dome profile + organic culinary lumpiness near center
        const dome = Math.cos(rn * (Math.PI / 2)) * height;
        const ridge =
          (Math.sin(x * 7.5) * Math.cos(z * 6.8) * 0.032 +
            Math.sin((x + z) * 12.0) * 0.014) *
          (1 - rn * 0.75);

        const y = dome + ridge;
        positions.push(x, y, z);

        // Planar top-down UV centered at (0.5, 0.5)
        const u = 0.5 + (x / (radius * 2)) * 0.94;
        const v = 0.5 - (z / (radius * 2)) * 0.94;
        uvs.push(u, v);
      }
    }

    const rowStride = radialSegs + 1;
    for (let rIdx = 0; rIdx < ringSegs; rIdx++) {
      for (let aIdx = 0; aIdx < radialSegs; aIdx++) {
        const i0 = rIdx * rowStride + aIdx;
        const i1 = i0 + 1;
        const i2 = i0 + rowStride;
        const i3 = i2 + 1;
        indices.push(i0, i2, i1);
        indices.push(i1, i2, i3);
      }
    }

    geo.dispose();
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    out.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    out.setIndex(indices);
    out.computeVertexNormals();
    return out;
  }, [radius, height]);

  return (
    <mesh geometry={domeGeo} position={[0, yOffset, 0]} castShadow receiveShadow>
      <meshPhysicalMaterial
        color={photoMaps ? "#FFFFFF" : "#A67028"}
        map={photoMaps?.map}
        bumpMap={photoMaps?.bumpMap}
        bumpScale={bumpScale}
        roughnessMap={photoMaps?.roughnessMap}
        roughness={0.28}
        clearcoat={clearcoat}
        clearcoatRoughness={0.12}
      />
    </mesh>
  );
}
