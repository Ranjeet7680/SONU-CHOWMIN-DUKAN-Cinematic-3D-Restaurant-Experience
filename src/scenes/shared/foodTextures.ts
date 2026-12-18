"use client";

import * as THREE from "three";

export type FoodTextureKind =
  | "noodle"
  | "ceramic"
  | "paratha"
  | "omelette"
  | "chicken"
  | "manchurian";

interface TextureBundle {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const cache = new Map<FoodTextureKind, TextureBundle>();

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function getFoodTextures(kind: FoodTextureKind): TextureBundle | null {
  if (typeof document === "undefined") return null;
  const existing = cache.get(kind);
  if (existing) return existing;

  const size = 256;
  const rand = seeded(kind.length * 997 + kind.charCodeAt(0) * 31);

  const [colorC, colorCtx] = makeCanvas(size);
  const [bumpC, bumpCtx] = makeCanvas(size);
  const [roughC, roughCtx] = makeCanvas(size);

  if (kind === "noodle") {
    colorCtx.fillStyle = "#D49B38";
    colorCtx.fillRect(0, 0, size, size);
    bumpCtx.fillStyle = "#808080";
    bumpCtx.fillRect(0, 0, size, size);
    roughCtx.fillStyle = "#3A3A3A"; // Glossy oil sheen
    roughCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 420; i++) {
      const y = rand() * size;
      const w = 18 + rand() * 80;
      const x = rand() * size;
      colorCtx.fillStyle = rand() > 0.72 ? "rgba(92,48,12,0.45)" : "rgba(255,215,115,0.28)";
      colorCtx.fillRect(x, y, w, 2.2);
      bumpCtx.fillStyle = rand() > 0.5 ? "rgba(220,220,220,0.3)" : "rgba(40,40,40,0.35)";
      bumpCtx.fillRect(x, y, w, 2);
      roughCtx.fillStyle = rand() > 0.5 ? "rgba(25,25,25,0.45)" : "rgba(110,110,110,0.3)";
      roughCtx.fillRect(x, y, w, 3);
    }
  } else if (kind === "ceramic") {
    colorCtx.fillStyle = "#0B1320";
    colorCtx.fillRect(0, 0, size, size);
    bumpCtx.fillStyle = "#808080";
    bumpCtx.fillRect(0, 0, size, size);
    roughCtx.fillStyle = "#484848";
    roughCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 900; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.8 + rand() * 2.2;
      colorCtx.fillStyle = rand() > 0.5 ? "rgba(28,42,64,0.35)" : "rgba(4,7,12,0.45)";
      colorCtx.beginPath();
      colorCtx.arc(x, y, r, 0, Math.PI * 2);
      colorCtx.fill();
      bumpCtx.fillStyle = rand() > 0.5 ? "rgba(170,170,170,0.25)" : "rgba(90,90,90,0.25)";
      bumpCtx.fillRect(x, y, r, r);
    }
  } else if (kind === "paratha") {
    colorCtx.fillStyle = "#C98D3B";
    colorCtx.fillRect(0, 0, size, size);
    bumpCtx.fillStyle = "#808080";
    bumpCtx.fillRect(0, 0, size, size);
    roughCtx.fillStyle = "#8C8C8C";
    roughCtx.fillRect(0, 0, size, size);

    // Flaky layers
    for (let i = 0; i < 160; i++) {
      const y = rand() * size;
      colorCtx.fillStyle = "rgba(245,205,125,0.22)";
      colorCtx.fillRect(0, y, size, 1.5 + rand() * 2);
      bumpCtx.fillStyle = "rgba(210,210,210,0.3)";
      bumpCtx.fillRect(0, y, size, 2);
    }
    // Blistered toasted brown spots
    for (let i = 0; i < 48; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 5 + rand() * 16;
      const grad = colorCtx.createRadialGradient(x, y, 1, x, y, r);
      grad.addColorStop(0, "rgba(62,28,8,0.85)");
      grad.addColorStop(0.6, "rgba(110,54,16,0.45)");
      grad.addColorStop(1, "rgba(201,141,59,0)");
      colorCtx.fillStyle = grad;
      colorCtx.beginPath();
      colorCtx.arc(x, y, r, 0, Math.PI * 2);
      colorCtx.fill();
    }
  } else if (kind === "omelette") {
    colorCtx.fillStyle = "#F4C23A";
    colorCtx.fillRect(0, 0, size, size);
    bumpCtx.fillStyle = "#808080";
    bumpCtx.fillRect(0, 0, size, size);
    roughCtx.fillStyle = "#626262";
    roughCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 450; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1.5 + rand() * 4;
      colorCtx.fillStyle = rand() > 0.8 ? "rgba(166,108,18,0.4)" : "rgba(255,232,140,0.35)";
      colorCtx.beginPath();
      colorCtx.arc(x, y, r, 0, Math.PI * 2);
      colorCtx.fill();
      bumpCtx.fillStyle = rand() > 0.5 ? "rgba(200,200,200,0.35)" : "rgba(70,70,70,0.35)";
      bumpCtx.beginPath();
      bumpCtx.arc(x, y, r, 0, Math.PI * 2);
      bumpCtx.fill();
    }
  } else {
    // chicken / manchurian crispy glazed texture
    colorCtx.fillStyle = kind === "chicken" ? "#8E2610" : "#5A240E";
    colorCtx.fillRect(0, 0, size, size);
    bumpCtx.fillStyle = "#808080";
    bumpCtx.fillRect(0, 0, size, size);
    roughCtx.fillStyle = "#242424"; // High-gloss chilli sauce coat
    roughCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 320; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 3 + rand() * 11;
      colorCtx.fillStyle =
        rand() > 0.5 ? "rgba(186,30,12,0.55)" : "rgba(46,14,6,0.48)";
      colorCtx.beginPath();
      colorCtx.arc(x, y, r, 0, Math.PI * 2);
      colorCtx.fill();
      bumpCtx.fillStyle = rand() > 0.5 ? "rgba(235,235,235,0.45)" : "rgba(40,40,40,0.45)";
      bumpCtx.beginPath();
      bumpCtx.arc(x, y, r, 0, Math.PI * 2);
      bumpCtx.fill();
    }
  }

  const toTex = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };

  const bundle: TextureBundle = {
    map: toTex(colorC, true),
    bumpMap: toTex(bumpC, false),
    roughnessMap: toTex(roughC, false),
  };
  cache.set(kind, bundle);
  return bundle;
}
