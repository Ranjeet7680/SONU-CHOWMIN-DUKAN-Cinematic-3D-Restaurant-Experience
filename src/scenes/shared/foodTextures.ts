"use client";

import * as THREE from "three";

export type FoodTextureKind =
  | "noodle"
  | "ceramic"
  | "paratha"
  | "omelette"
  | "chicken"
  | "manchurian"
  | "wood";

interface TextureBundle {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const cache = new Map<FoodTextureKind, TextureBundle>();

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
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

  const size = 512;
  const rand = seeded(kind.length * 997 + kind.charCodeAt(0) * 31);

  const [colorC, colorCtx] = makeCanvas(size);
  const [bumpC, bumpCtx] = makeCanvas(size);
  const [roughC, roughCtx] = makeCanvas(size);

  if (kind === "noodle") {
    colorCtx.fillStyle = "#D49B38";
    colorCtx.fillRect(0, 0, size, size);
    bumpCtx.fillStyle = "#808080";
    bumpCtx.fillRect(0, 0, size, size);
    roughCtx.fillStyle = "#2E2E2E"; // Wet cooking oil sheen
    roughCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 950; i++) {
      const y = rand() * size;
      const w = 24 + rand() * 140;
      const x = rand() * size;
      const isSear = rand() > 0.78;
      colorCtx.fillStyle = isSear
        ? "rgba(82,38,8,0.48)"
        : "rgba(255,218,120,0.3)";
      colorCtx.fillRect(x, y, w, 2.4);
      bumpCtx.fillStyle = rand() > 0.5 ? "rgba(225,225,225,0.28)" : "rgba(45,45,45,0.3)";
      bumpCtx.fillRect(x, y, w, 2.2);
      roughCtx.fillStyle = rand() > 0.4 ? "rgba(18,18,18,0.5)" : "rgba(110,110,110,0.28)";
      roughCtx.fillRect(x, y, w, 3);
    }
    // Fine chili / pepper specks
    for (let i = 0; i < 120; i++) {
      colorCtx.fillStyle = rand() > 0.5 ? "rgba(175,28,12,0.75)" : "rgba(35,20,10,0.7)";
      colorCtx.fillRect(rand() * size, rand() * size, 2.5, 2.5);
    }
  } else if (kind === "ceramic") {
    colorCtx.fillStyle = "#0B111B";
    colorCtx.fillRect(0, 0, size, size);
    bumpCtx.fillStyle = "#808080";
    bumpCtx.fillRect(0, 0, size, size);
    roughCtx.fillStyle = "#484848";
    roughCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 1800; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.8 + rand() * 2.4;
      colorCtx.fillStyle = rand() > 0.5 ? "rgba(26,38,56,0.35)" : "rgba(4,6,10,0.45)";
      colorCtx.beginPath();
      colorCtx.arc(x, y, r, 0, Math.PI * 2);
      colorCtx.fill();
      bumpCtx.fillStyle = rand() > 0.5 ? "rgba(175,175,175,0.24)" : "rgba(85,85,85,0.24)";
      bumpCtx.fillRect(x, y, r, r);
    }
  } else if (kind === "paratha") {
    colorCtx.fillStyle = "#C98D3B";
    colorCtx.fillRect(0, 0, size, size);
    bumpCtx.fillStyle = "#808080";
    bumpCtx.fillRect(0, 0, size, size);
    roughCtx.fillStyle = "#7D7D7D";
    roughCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 320; i++) {
      const y = rand() * size;
      colorCtx.fillStyle = "rgba(248,210,130,0.24)";
      colorCtx.fillRect(0, y, size, 1.5 + rand() * 2.5);
      bumpCtx.fillStyle = "rgba(218,218,218,0.32)";
      bumpCtx.fillRect(0, y, size, 2.2);
    }
    for (let i = 0; i < 90; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 8 + rand() * 26;
      const grad = colorCtx.createRadialGradient(x, y, 2, x, y, r);
      grad.addColorStop(0, "rgba(58,24,6,0.88)");
      grad.addColorStop(0.55, "rgba(112,52,14,0.48)");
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
    roughCtx.fillStyle = "#5C5C5C";
    roughCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 850; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1.5 + rand() * 5;
      colorCtx.fillStyle = rand() > 0.82 ? "rgba(150,90,14,0.42)" : "rgba(255,235,145,0.36)";
      colorCtx.beginPath();
      colorCtx.arc(x, y, r, 0, Math.PI * 2);
      colorCtx.fill();
      bumpCtx.fillStyle = rand() > 0.5 ? "rgba(210,210,210,0.35)" : "rgba(65,65,65,0.35)";
      bumpCtx.beginPath();
      bumpCtx.arc(x, y, r, 0, Math.PI * 2);
      bumpCtx.fill();
    }
  } else if (kind === "wood") {
    colorCtx.fillStyle = "#2A1810";
    colorCtx.fillRect(0, 0, size, size);
    bumpCtx.fillStyle = "#808080";
    bumpCtx.fillRect(0, 0, size, size);
    roughCtx.fillStyle = "#525252";
    roughCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 240; i++) {
      const x = rand() * size;
      colorCtx.fillStyle = rand() > 0.5 ? "rgba(68,38,22,0.45)" : "rgba(18,9,5,0.5)";
      colorCtx.fillRect(x, 0, 1.5 + rand() * 3, size);
      bumpCtx.fillStyle = "rgba(120,120,120,0.3)";
      bumpCtx.fillRect(x, 0, 2, size);
    }
  } else {
    // chicken / manchurian crispy glazed texture
    colorCtx.fillStyle = kind === "chicken" ? "#982810" : "#5A240E";
    colorCtx.fillRect(0, 0, size, size);
    bumpCtx.fillStyle = "#808080";
    bumpCtx.fillRect(0, 0, size, size);
    roughCtx.fillStyle = "#202020"; // High-gloss chilli glaze coat
    roughCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 640; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 4 + rand() * 14;
      colorCtx.fillStyle =
        rand() > 0.45 ? "rgba(198,32,12,0.58)" : "rgba(44,12,5,0.52)";
      colorCtx.beginPath();
      colorCtx.arc(x, y, r, 0, Math.PI * 2);
      colorCtx.fill();
      bumpCtx.fillStyle = rand() > 0.5 ? "rgba(242,242,242,0.5)" : "rgba(32,32,32,0.5)";
      bumpCtx.beginPath();
      bumpCtx.arc(x, y, r, 0, Math.PI * 2);
      bumpCtx.fill();
    }
    // Roasted char & sesame flecks
    for (let i = 0; i < 85; i++) {
      colorCtx.fillStyle = rand() > 0.35 ? "rgba(28,8,4,0.8)" : "rgba(255,232,180,0.85)";
      colorCtx.beginPath();
      colorCtx.arc(rand() * size, rand() * size, 2.2, 0, Math.PI * 2);
      colorCtx.fill();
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
