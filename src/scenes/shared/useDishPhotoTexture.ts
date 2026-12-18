"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";

export interface DishPhotoMaps {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const mapCache = new Map<string, DishPhotoMaps>();

/**
 * Extracts a centered, cropped food-core albedo map plus luminance-derived
 * bump and oil-roughness maps from a local dish photograph for realistic 3D relief.
 */
export function useDishPhotoMaps(
  imagePath: string,
  cropScale = 0.58
): DishPhotoMaps | null {
  const cacheKey = `${imagePath}:${cropScale}`;
  const [maps, setMaps] = useState<DishPhotoMaps | null>(
    () => mapCache.get(cacheKey) ?? null
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const cached = mapCache.get(cacheKey);
    if (cached) {
      setMaps(cached);
      return;
    }

    let cancelled = false;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = imagePath;

    img.onload = () => {
      if (cancelled) return;
      const size = 512;

      const colorCanvas = document.createElement("canvas");
      colorCanvas.width = size;
      colorCanvas.height = size;
      const cCtx = colorCanvas.getContext("2d");

      const bumpCanvas = document.createElement("canvas");
      bumpCanvas.width = size;
      bumpCanvas.height = size;
      const bCtx = bumpCanvas.getContext("2d");

      const roughCanvas = document.createElement("canvas");
      roughCanvas.width = size;
      roughCanvas.height = size;
      const rCtx = roughCanvas.getContext("2d");

      if (!cCtx || !bCtx || !rCtx) return;

      // Crop centered food area inside the studio photo
      const sw = img.width * cropScale;
      const sh = img.height * cropScale;
      const sx = (img.width - sw) / 2;
      const sy = (img.height - sh) / 2;

      cCtx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
      const srcData = cCtx.getImageData(0, 0, size, size);
      const bumpData = bCtx.createImageData(size, size);
      const roughData = rCtx.createImageData(size, size);

      const d = srcData.data;
      const bd = bumpData.data;
      const rd = roughData.data;

      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        // Brighter ridges sit higher; dark sauce valleys stay recessed & super glossy
        const bump = Math.min(255, Math.max(0, lum * 1.15));
        const rough = Math.min(220, Math.max(20, 45 + (180 - lum) * 0.45));

        bd[i] = bd[i + 1] = bd[i + 2] = bump;
        bd[i + 3] = 255;

        rd[i] = rd[i + 1] = rd[i + 2] = rough;
        rd[i + 3] = 255;
      }

      bCtx.putImageData(bumpData, 0, 0);
      rCtx.putImageData(roughData, 0, 0);

      const mapTex = new THREE.CanvasTexture(colorCanvas);
      mapTex.colorSpace = THREE.SRGBColorSpace;
      mapTex.needsUpdate = true;

      const bumpTex = new THREE.CanvasTexture(bumpCanvas);
      bumpTex.needsUpdate = true;

      const roughTex = new THREE.CanvasTexture(roughCanvas);
      roughTex.needsUpdate = true;

      const bundle: DishPhotoMaps = {
        map: mapTex,
        bumpMap: bumpTex,
        roughnessMap: roughTex,
      };
      mapCache.set(cacheKey, bundle);
      setMaps(bundle);
    };

    return () => {
      cancelled = true;
    };
  }, [cacheKey, cropScale, imagePath]);

  return maps;
}
