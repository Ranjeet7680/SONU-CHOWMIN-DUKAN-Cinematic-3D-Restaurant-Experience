"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";

export interface DishPhotoMaps {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const mapCache = new Map<string, DishPhotoMaps>();

function buildMapsFromImage(
  img: HTMLImageElement,
  cropScale: number,
  repeat: number,
  minRough = 45,
  maxRough = 210
): DishPhotoMaps | null {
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

  if (!cCtx || !bCtx || !rCtx) return null;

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
    const bump = Math.min(255, Math.max(0, lum * 1.15));
    const rough = Math.min(maxRough, Math.max(minRough, minRough + ((200 - lum) / 200) * (maxRough - minRough)));

    bd[i] = bd[i + 1] = bd[i + 2] = bump;
    bd[i + 3] = 255;

    rd[i] = rd[i + 1] = rd[i + 2] = rough;
    rd[i + 3] = 255;
  }

  bCtx.putImageData(bumpData, 0, 0);
  rCtx.putImageData(roughData, 0, 0);

  const setup = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    map: setup(colorCanvas, true),
    bumpMap: setup(bumpCanvas, false),
    roughnessMap: setup(roughCanvas, false),
  };
}

/**
 * Extracts a centered, cropped food-core albedo map plus luminance-derived
 * bump and oil-roughness maps from a local dish photograph for realistic 3D relief.
 */
export function useDishPhotoMaps(
  imagePath: string,
  cropScale = 0.58
): DishPhotoMaps | null {
  const cacheKey = `dish:${imagePath}:${cropScale}`;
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
      const bundle = buildMapsFromImage(img, cropScale, 1, 45, 200);
      if (bundle) {
        mapCache.set(cacheKey, bundle);
        setMaps(bundle);
      }
    };
    return () => {
      cancelled = true;
    };
  }, [cacheKey, cropScale, imagePath]);

  return maps;
}

/**
 * Loads a seamless extracted food texture (e.g., paratha crust or crispy fried chicken)
 * with configurable tiling and matte-to-glossy roughness bounds.
 */
export function useTileFoodMaps(
  texturePath: string,
  repeat = 1.5,
  minRough = 60,
  maxRough = 225
): DishPhotoMaps | null {
  const cacheKey = `tile:${texturePath}:${repeat}:${minRough}:${maxRough}`;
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
    img.src = texturePath;
    img.onload = () => {
      if (cancelled) return;
      const bundle = buildMapsFromImage(img, 1, repeat, minRough, maxRough);
      if (bundle) {
        mapCache.set(cacheKey, bundle);
        setMaps(bundle);
      }
    };
    return () => {
      cancelled = true;
    };
  }, [cacheKey, maxRough, minRough, repeat, texturePath]);

  return maps;
}
