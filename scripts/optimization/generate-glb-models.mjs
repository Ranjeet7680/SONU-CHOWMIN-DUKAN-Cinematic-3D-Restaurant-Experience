/**
 * Procedural Binary glTF 2.0 (.glb) Food & Logo Asset Generator
 * Generates valid, multi-mesh PBR .glb models for all 12 Sonu Chowmin Dukan
 * dishes plus the 3D golden logo emblem into public/models/.
 */

import fs from "node:fs";
import path from "node:path";

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

class MeshBuilder {
  constructor() {
    this.positions = [];
    this.normals = [];
    this.uvs = [];
    this.indices = [];
    this.vertexMap = new Map();
  }

  _quantKey(p) {
    return `${Math.round(p[0] * 10000)},${Math.round(p[1] * 10000)},${Math.round(p[2] * 10000)}`;
  }

  _getOrAddVertex(p, uv = [0.5, 0.5]) {
    const key = this._quantKey(p);
    const existing = this.vertexMap.get(key);
    if (existing !== undefined) return existing;
    const idx = this.positions.length / 3;
    this.positions.push(p[0], p[1], p[2]);
    this.normals.push(0, 0, 0);
    this.uvs.push(uv[0], uv[1]);
    this.vertexMap.set(key, idx);
    return idx;
  }

  addTriangle(a, b, c, uvA = [0, 0], uvB = [1, 0], uvC = [1, 1]) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;

    const i0 = this._getOrAddVertex(a, uvA);
    const i1 = this._getOrAddVertex(b, uvB);
    const i2 = this._getOrAddVertex(c, uvC);

    for (const idx of [i0, i1, i2]) {
      this.normals[idx * 3] += nx;
      this.normals[idx * 3 + 1] += ny;
      this.normals[idx * 3 + 2] += nz;
    }
    this.indices.push(i0, i1, i2);
  }

  finalizeNormals() {
    for (let i = 0; i < this.normals.length; i += 3) {
      const nx = this.normals[i];
      const ny = this.normals[i + 1];
      const nz = this.normals[i + 2];
      const len = Math.hypot(nx, ny, nz) || 1;
      this.normals[i] = nx / len;
      this.normals[i + 1] = ny / len;
      this.normals[i + 2] = nz / len;
    }
  }

  addQuad(a, b, c, d, uvA = [0, 0], uvB = [1, 0], uvC = [1, 1], uvD = [0, 1]) {
    this.addTriangle(a, b, c, uvA, uvB, uvC);
    this.addTriangle(a, c, d, uvA, uvC, uvD);
  }

  addLathe(profile, segments = 32) {
    for (let s = 0; s < segments; s++) {
      const a0 = (s / segments) * Math.PI * 2;
      const a1 = ((s + 1) / segments) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);

      for (let i = 0; i < profile.length - 1; i++) {
        const [r0, y0] = profile[i];
        const [r1, y1] = profile[i + 1];
        const p00 = [r0 * c0, y0, r0 * s0];
        const p01 = [r0 * c1, y0, r0 * s1];
        const p10 = [r1 * c0, y1, r1 * s0];
        const p11 = [r1 * c1, y1, r1 * s1];
        this.addQuad(p00, p10, p11, p01);
      }
    }
  }

  addTube(points, radius = 0.016, radialSegs = 6) {
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      const tx = dx / len, ty = dy / len, tz = dz / len;

      // Orthogonal basis
      const up = Math.abs(ty) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      let bx = ty * up[2] - tz * up[1];
      let by = tz * up[0] - tx * up[2];
      let bz = tx * up[1] - ty * up[0];
      const bLen = Math.hypot(bx, by, bz) || 1;
      bx /= bLen; by /= bLen; bz /= bLen;

      const cx = ty * bz - tz * by;
      const cy = tz * bx - tx * bz;
      const cz = tx * by - ty * bx;

      for (let s = 0; s < radialSegs; s++) {
        const a0 = (s / radialSegs) * Math.PI * 2;
        const a1 = ((s + 1) / radialSegs) * Math.PI * 2;
        const ca0 = Math.cos(a0) * radius, sa0 = Math.sin(a0) * radius;
        const ca1 = Math.cos(a1) * radius, sa1 = Math.sin(a1) * radius;

        const v00 = [p0[0] + bx * ca0 + cx * sa0, p0[1] + by * ca0 + cy * sa0, p0[2] + bz * ca0 + cz * sa0];
        const v01 = [p0[0] + bx * ca1 + cx * sa1, p0[1] + by * ca1 + cy * sa1, p0[2] + bz * ca1 + cz * sa1];
        const v10 = [p1[0] + bx * ca0 + cx * sa0, p1[1] + by * ca0 + cy * sa0, p1[2] + bz * ca0 + cz * sa0];
        const v11 = [p1[0] + bx * ca1 + cx * sa1, p1[1] + by * ca1 + cy * sa1, p1[2] + bz * ca1 + cz * sa1];

        this.addQuad(v00, v10, v11, v01);
      }
    }
  }

  addBox(center, size, rotY = 0, rotX = 0) {
    const [hx, hy, hz] = [size[0] / 2, size[1] / 2, size[2] / 2];
    const corners = [
      [-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz],
      [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz],
    ].map(([x, y, z]) => {
      // rotX
      const y1 = y * Math.cos(rotX) - z * Math.sin(rotX);
      const z1 = y * Math.sin(rotX) + z * Math.cos(rotX);
      // rotY
      const x2 = x * Math.cos(rotY) + z1 * Math.sin(rotY);
      const z2 = -x * Math.sin(rotY) + z1 * Math.cos(rotY);
      return [center[0] + x2, center[1] + y1, center[2] + z2];
    });
    const faces = [
      [0, 3, 2, 1], [4, 5, 6, 7],
      [0, 1, 5, 4], [2, 3, 7, 6],
      [0, 4, 7, 3], [1, 2, 6, 5],
    ];
    for (const [i0, i1, i2, i3] of faces) {
      this.addQuad(corners[i0], corners[i1], corners[i2], corners[i3]);
    }
  }

  addSphere(center, radius, latSegs = 8, lonSegs = 12, squashY = 1.0, jitter = 0, rand = Math.random) {
    const ring = [];
    for (let lat = 0; lat <= latSegs; lat++) {
      const theta = (lat / latSegs) * Math.PI;
      const sinT = Math.sin(theta), cosT = Math.cos(theta);
      const row = [];
      for (let lon = 0; lon <= lonSegs; lon++) {
        const phi = (lon / lonSegs) * Math.PI * 2;
        const j = jitter > 0 ? 1 + (rand() - 0.5) * jitter : 1;
        const r = radius * j;
        row.push([
          center[0] + r * sinT * Math.cos(phi),
          center[1] + r * cosT * squashY,
          center[2] + r * sinT * Math.sin(phi),
        ]);
      }
      ring.push(row);
    }
    for (let lat = 0; lat < latSegs; lat++) {
      for (let lon = 0; lon < lonSegs; lon++) {
        this.addQuad(
          ring[lat][lon],
          ring[lat + 1][lon],
          ring[lat + 1][lon + 1],
          ring[lat][lon + 1]
        );
      }
    }
  }

  addCylinderX(center, radius, length, segs = 24, angleSpan = Math.PI * 2, thickness = 0) {
    const hx = length / 2;
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * angleSpan;
      const a1 = ((s + 1) / segs) * angleSpan;
      const y0 = Math.cos(a0) * radius, z0 = Math.sin(a0) * radius;
      const y1 = Math.cos(a1) * radius, z1 = Math.sin(a1) * radius;

      this.addQuad(
        [center[0] - hx, center[1] + y0, center[2] + z0],
        [center[0] + hx, center[1] + y0, center[2] + z0],
        [center[0] + hx, center[1] + y1, center[2] + z1],
        [center[0] - hx, center[1] + y1, center[2] + z1]
      );

      if (thickness > 0) {
        const ir = radius - thickness;
        const iy0 = Math.cos(a0) * ir, iz0 = Math.sin(a0) * ir;
        const iy1 = Math.cos(a1) * ir, iz1 = Math.sin(a1) * ir;
        this.addQuad(
          [center[0] + hx, center[1] + y0, center[2] + z0],
          [center[0] + hx, center[1] + iy0, center[2] + iz0],
          [center[0] + hx, center[1] + iy1, center[2] + iz1],
          [center[0] + hx, center[1] + y1, center[2] + z1]
        );
        this.addQuad(
          [center[0] - hx, center[1] + iy0, center[2] + iz0],
          [center[0] - hx, center[1] + y0, center[2] + z0],
          [center[0] - hx, center[1] + y1, center[2] + z1],
          [center[0] - hx, center[1] + iy1, center[2] + iz1]
        );
      }
    }
  }
}

function buildGlbFromPrimitives(parts) {
  // parts: Array<{ name: string, builder: MeshBuilder, color: [r,g,b,a], metallic: number, roughness: number }>
  const bufferChunks = [];
  let byteOffset = 0;

  const accessors = [];
  const bufferViews = [];
  const materials = [];
  const meshes = [];
  const nodes = [];

  for (let idx = 0; idx < parts.length; idx++) {
    const part = parts[idx];
    part.builder.finalizeNormals();
    const posArr = new Float32Array(part.builder.positions);
    const normArr = new Float32Array(part.builder.normals);
    const uvArr = new Float32Array(part.builder.uvs);
    const idxArr = new Uint32Array(part.builder.indices);

    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let i = 0; i < posArr.length; i += 3) {
      minX = Math.min(minX, posArr[i]); maxX = Math.max(maxX, posArr[i]);
      minY = Math.min(minY, posArr[i + 1]); maxY = Math.max(maxY, posArr[i + 1]);
      minZ = Math.min(minZ, posArr[i + 2]); maxZ = Math.max(maxZ, posArr[i + 2]);
    }

    const posBuf = Buffer.from(posArr.buffer);
    const normBuf = Buffer.from(normArr.buffer);
    const uvBuf = Buffer.from(uvArr.buffer);
    const idxBuf = Buffer.from(idxArr.buffer);

    const posViewIdx = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset, byteLength: posBuf.length, target: 34962 });
    byteOffset += posBuf.length;
    bufferChunks.push(posBuf);

    const normViewIdx = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset, byteLength: normBuf.length, target: 34962 });
    byteOffset += normBuf.length;
    bufferChunks.push(normBuf);

    const uvViewIdx = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset, byteLength: uvBuf.length, target: 34962 });
    byteOffset += uvBuf.length;
    bufferChunks.push(uvBuf);

    const idxViewIdx = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset, byteLength: idxBuf.length, target: 34963 });
    byteOffset += idxBuf.length;
    bufferChunks.push(idxBuf);

    const posAccIdx = accessors.length;
    accessors.push({
      bufferView: posViewIdx,
      componentType: 5126, // FLOAT
      count: posArr.length / 3,
      type: "VEC3",
      min: [minX, minY, minZ],
      max: [maxX, maxY, maxZ],
    });

    const normAccIdx = accessors.length;
    accessors.push({
      bufferView: normViewIdx,
      componentType: 5126,
      count: normArr.length / 3,
      type: "VEC3",
    });

    const uvAccIdx = accessors.length;
    accessors.push({
      bufferView: uvViewIdx,
      componentType: 5126,
      count: uvArr.length / 2,
      type: "VEC2",
    });

    const idxAccIdx = accessors.length;
    accessors.push({
      bufferView: idxViewIdx,
      componentType: 5125, // UNSIGNED_INT
      count: idxArr.length,
      type: "SCALAR",
    });

    materials.push({
      name: `${part.name}_mat`,
      pbrMetallicRoughness: {
        baseColorFactor: part.color,
        metallicFactor: part.metallic ?? 0.0,
        roughnessFactor: part.roughness ?? 0.45,
      },
      doubleSided: true,
    });

    meshes.push({
      name: part.name,
      primitives: [
        {
          attributes: { POSITION: posAccIdx, NORMAL: normAccIdx, TEXCOORD_0: uvAccIdx },
          indices: idxAccIdx,
          material: idx,
        },
      ],
    });

    nodes.push({ name: part.name, mesh: idx });
  }

  // Pad binary chunk to 4 bytes
  const rawBin = Buffer.concat(bufferChunks);
  const binPad = (4 - (rawBin.length % 4)) % 4;
  const binBuffer = binPad > 0 ? Buffer.concat([rawBin, Buffer.alloc(binPad)]) : rawBin;

  const gltf = {
    asset: { version: "2.0", generator: "SonuChowminDukan-ProceduralGLB" },
    scene: 0,
    scenes: [{ nodes: nodes.map((_, i) => i) }],
    nodes,
    meshes,
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: binBuffer.length }],
  };

  const jsonRaw = Buffer.from(JSON.stringify(gltf), "utf8");
  const jsonPad = (4 - (jsonRaw.length % 4)) % 4;
  const jsonBuffer =
    jsonPad > 0 ? Buffer.concat([jsonRaw, Buffer.from(" ".repeat(jsonPad))]) : jsonRaw;

  const totalLength = 12 + 8 + jsonBuffer.length + 8 + binBuffer.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // 'glTF'
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLength, 8);

  const jsonChunkHeader = Buffer.alloc(8);
  jsonChunkHeader.writeUInt32LE(jsonBuffer.length, 0);
  jsonChunkHeader.writeUInt32LE(0x4e4f534a, 4); // 'JSON'

  const binChunkHeader = Buffer.alloc(8);
  binChunkHeader.writeUInt32LE(binBuffer.length, 0);
  binChunkHeader.writeUInt32LE(0x004e4942, 4); // 'BIN\0'

  return Buffer.concat([header, jsonChunkHeader, jsonBuffer, binChunkHeader, binBuffer]);
}

function createBowlMesh() {
  const b = new MeshBuilder();
  b.addLathe([
    [0.01, -0.32],
    [0.42, -0.32],
    [0.54, -0.18],
    [0.72, 0.04],
    [0.82, 0.22],
    [0.78, 0.24],
    [0.68, 0.06],
    [0.48, -0.14],
    [0.01, -0.22],
  ], 36);
  return b;
}

function createChowminParts(opts, seed) {
  const rand = seededRandom(seed);
  const parts = [];

  parts.push({
    name: "Bowl",
    builder: createBowlMesh(),
    color: [0.05, 0.08, 0.13, 1],
    metallic: 0.18,
    roughness: 0.26,
  });

  // Base mound
  const mound = new MeshBuilder();
  mound.addSphere([0, 0.02, 0], 0.56, 8, 16, 0.45, 0.06, rand);
  parts.push({
    name: "NoodleBed",
    builder: mound,
    color: opts.dark ? [0.58, 0.38, 0.16, 1] : [0.76, 0.58, 0.24, 1],
    roughness: 0.32,
  });

  // Noodle strands (finer, denser curly geometry)
  const noodles = new MeshBuilder();
  const strandCount = 54;
  for (let i = 0; i < strandCount; i++) {
    const baseAngle = (i / strandCount) * Math.PI * 2;
    const baseR = 0.08 + rand() * 0.48;
    const pts = [];
    for (let s = 0; s < 10; s++) {
      const t = s / 9;
      const a = baseAngle + t * (1.4 + rand() * 1.6);
      const r = baseR * (0.58 + 0.46 * Math.sin(t * Math.PI)) + Math.sin(t * 9 + i) * 0.03;
      const y = 0.05 + 0.25 * Math.sin(t * Math.PI) + (rand() - 0.5) * 0.045;
      pts.push([r * Math.cos(a), y, r * Math.sin(a)]);
    }
    noodles.addTube(pts, 0.013, 6);
  }
  parts.push({
    name: "Noodles",
    builder: noodles,
    color: opts.dark ? [0.64, 0.44, 0.18, 1] : [0.88, 0.69, 0.32, 1],
    roughness: 0.22,
  });

  // Carrots
  const carrots = new MeshBuilder();
  for (let i = 0; i < 16; i++) {
    const a = rand() * Math.PI * 2;
    const r = 0.08 + rand() * 0.46;
    carrots.addBox([r * Math.cos(a), 0.2 + rand() * 0.14, r * Math.sin(a)], [0.024, 0.02, 0.16], rand() * 3, rand() * 0.7);
  }
  parts.push({ name: "Carrots", builder: carrots, color: [0.92, 0.34, 0.06, 1], roughness: 0.32 });

  // Capsicum & Cabbage
  const capsicum = new MeshBuilder();
  for (let i = 0; i < 15; i++) {
    const a = rand() * Math.PI * 2;
    const r = 0.08 + rand() * 0.46;
    capsicum.addBox([r * Math.cos(a), 0.18 + rand() * 0.15, r * Math.sin(a)], [0.032, 0.022, 0.14], rand() * 3, rand() * 0.7);
  }
  parts.push({ name: "Capsicum", builder: capsicum, color: [0.16, 0.60, 0.20, 1], roughness: 0.30 });

  // Spring Onions
  const springOnion = new MeshBuilder();
  for (let i = 0; i < 14; i++) {
    const a = rand() * Math.PI * 2;
    const r = 0.05 + rand() * 0.42;
    springOnion.addSphere([r * Math.cos(a), 0.25 + rand() * 0.12, r * Math.sin(a)], 0.028, 5, 8, 0.5, 0, rand);
  }
  parts.push({ name: "SpringOnions", builder: springOnion, color: [0.36, 0.78, 0.26, 1], roughness: 0.35 });

  if (opts.egg) {
    const egg = new MeshBuilder();
    for (let i = 0; i < 12; i++) {
      const a = rand() * Math.PI * 2;
      const r = 0.08 + rand() * 0.42;
      egg.addSphere([r * Math.cos(a), 0.22 + rand() * 0.13, r * Math.sin(a)], 0.058, 6, 8, 0.65, 0.28, rand);
    }
    parts.push({ name: "ScrambledEgg", builder: egg, color: [0.96, 0.80, 0.24, 1], roughness: 0.36 });
  }

  if (opts.chicken) {
    const chicken = new MeshBuilder();
    for (let i = 0; i < 11; i++) {
      const a = rand() * Math.PI * 2;
      const r = 0.08 + rand() * 0.40;
      chicken.addSphere([r * Math.cos(a), 0.24 + rand() * 0.12, r * Math.sin(a)], 0.072, 7, 10, 0.78, 0.3, rand);
    }
    parts.push({ name: "ChickenStrips", builder: chicken, color: [0.56, 0.24, 0.12, 1], roughness: 0.24 });
  }

  return parts;
}

function createRollParts(opts, seed) {
  const rand = seededRandom(seed);
  const parts = [];

  const paratha = new MeshBuilder();
  paratha.addCylinderX([0, 0, 0], 0.28, 1.32, 28, Math.PI * 2, 0.032);
  if (opts.lachha) {
    paratha.addCylinderX([0, 0, 0], 0.305, 1.24, 24, Math.PI * 1.85, 0.018);
    paratha.addCylinderX([0, 0, 0], 0.325, 1.12, 24, Math.PI * 1.7, 0.016);
  }
  parts.push({ name: "Paratha", builder: paratha, color: [0.78, 0.56, 0.26, 1], roughness: 0.55 });

  // Char spots
  const spots = new MeshBuilder();
  for (let i = 0; i < 18; i++) {
    const ang = rand() * Math.PI * 2;
    const x = (rand() - 0.5) * 1.15;
    const r = opts.lachha ? 0.315 : 0.282;
    spots.addSphere([x, Math.cos(ang) * r, Math.sin(ang) * r], 0.038, 4, 6, 0.5, 0.2, rand);
  }
  parts.push({ name: "ToastedSpots", builder: spots, color: [0.32, 0.18, 0.08, 1], roughness: 0.65 });

  if (opts.egg) {
    const egg = new MeshBuilder();
    egg.addCylinderX([0, 0, 0], 0.245, 1.35, 24, Math.PI * 2, 0.025);
    parts.push({ name: "EggLayer", builder: egg, color: [0.95, 0.79, 0.24, 1], roughness: 0.38 });
  }

  // Filling poking from both ends
  const veggies = new MeshBuilder();
  for (const side of [-0.68, 0.68]) {
    for (let i = 0; i < 8; i++) {
      veggies.addBox([side + (rand() - 0.5) * 0.1, (rand() - 0.5) * 0.2, (rand() - 0.5) * 0.2], [0.14, 0.028, 0.032], rand() * 3, rand());
    }
  }
  parts.push({ name: "VegFilling", builder: veggies, color: [0.22, 0.64, 0.22, 1], roughness: 0.32 });

  if (opts.chicken) {
    const chicken = new MeshBuilder();
    for (const side of [-0.66, 0.66]) {
      for (let i = 0; i < 5; i++) {
        chicken.addBox([side, (rand() - 0.5) * 0.16, (rand() - 0.5) * 0.16], [0.12, 0.065, 0.065], rand() * 3, rand());
      }
    }
    parts.push({ name: "ChickenFilling", builder: chicken, color: [0.58, 0.22, 0.10, 1], roughness: 0.28 });
  }

  // Sauce core
  const sauce = new MeshBuilder();
  sauce.addCylinderX([0, 0, 0], 0.09, 1.38, 12, Math.PI * 2, 0);
  parts.push({ name: "SauceGlaze", builder: sauce, color: [0.68, 0.10, 0.06, 1], roughness: 0.14 });

  return parts;
}

function createChickenChilliParts(seed) {
  const rand = seededRandom(seed);
  const parts = [];
  parts.push({ name: "Bowl", builder: createBowlMesh(), color: [0.05, 0.08, 0.13, 1], metallic: 0.18, roughness: 0.26 });

  const saucePool = new MeshBuilder();
  saucePool.addSphere([0, -0.04, 0], 0.54, 6, 16, 0.25, 0, rand);
  parts.push({ name: "ChilliSauce", builder: saucePool, color: [0.46, 0.05, 0.03, 1], roughness: 0.08 });

  const pieces = new MeshBuilder();
  for (let i = 0; i < 14; i++) {
    const a = rand() * Math.PI * 2;
    const r = i < 4 ? rand() * 0.15 : 0.18 + rand() * 0.34;
    const y = i < 4 ? 0.22 + rand() * 0.08 : 0.06 + rand() * 0.14;
    pieces.addSphere([r * Math.cos(a), y, r * Math.sin(a)], 0.11, 8, 12, 0.85, 0.32, rand);
  }
  parts.push({ name: "FriedChicken", builder: pieces, color: [0.58, 0.12, 0.06, 1], roughness: 0.14 });

  const capsicum = new MeshBuilder();
  for (let i = 0; i < 12; i++) {
    const a = rand() * Math.PI * 2;
    const r = 0.1 + rand() * 0.44;
    capsicum.addBox([r * Math.cos(a), 0.12 + rand() * 0.14, r * Math.sin(a)], [0.09, 0.02, 0.09], rand() * 3, rand() * 0.6);
  }
  parts.push({ name: "Capsicum", builder: capsicum, color: [0.16, 0.56, 0.18, 1], roughness: 0.22 });

  const onions = new MeshBuilder();
  for (let i = 0; i < 10; i++) {
    const a = rand() * Math.PI * 2;
    const r = 0.12 + rand() * 0.40;
    onions.addBox([r * Math.cos(a), 0.14 + rand() * 0.14, r * Math.sin(a)], [0.08, 0.02, 0.08], rand() * 3, rand() * 0.6);
  }
  parts.push({ name: "Onions", builder: onions, color: [0.85, 0.72, 0.78, 1], roughness: 0.25 });

  return parts;
}

function createManchurianParts(seed) {
  const rand = seededRandom(seed);
  const parts = [];
  parts.push({ name: "Bowl", builder: createBowlMesh(), color: [0.05, 0.08, 0.13, 1], metallic: 0.18, roughness: 0.26 });

  const gravy = new MeshBuilder();
  gravy.addSphere([0, -0.02, 0], 0.56, 6, 16, 0.28, 0, rand);
  parts.push({ name: "ManchurianGravy", builder: gravy, color: [0.22, 0.08, 0.04, 1], roughness: 0.09 });

  const balls = new MeshBuilder();
  const centers = [
    [0, 0.22, 0], [0.26, 0.12, 0.12], [-0.24, 0.12, 0.16],
    [0.08, 0.10, -0.28], [-0.28, 0.10, -0.18], [0.30, 0.08, -0.18],
    [0.16, 0.20, 0.22], [-0.12, 0.22, -0.14],
  ];
  for (const c of centers) {
    balls.addSphere(c, 0.125, 10, 14, 0.92, 0.16, rand);
  }
  parts.push({ name: "ManchurianBalls", builder: balls, color: [0.34, 0.15, 0.06, 1], roughness: 0.18 });

  const garnish = new MeshBuilder();
  for (let i = 0; i < 18; i++) {
    const a = rand() * Math.PI * 2;
    const r = rand() * 0.42;
    garnish.addSphere([r * Math.cos(a), 0.26 + rand() * 0.10, r * Math.sin(a)], 0.026, 4, 8, 0.45, 0, rand);
  }
  parts.push({ name: "SpringOnionGarnish", builder: garnish, color: [0.32, 0.78, 0.26, 1], roughness: 0.35 });

  return parts;
}

function createLogoParts() {
  const parts = [];
  const goldWok = new MeshBuilder();
  goldWok.addLathe([
    [0.01, -0.25], [0.35, -0.25], [0.65, 0.05], [0.76, 0.22],
    [0.72, 0.24], [0.60, 0.07], [0.32, -0.20], [0.01, -0.20],
  ], 40);
  parts.push({ name: "GoldenWok", builder: goldWok, color: [0.83, 0.69, 0.22, 1], metallic: 0.92, roughness: 0.18 });

  const chopsticks = new MeshBuilder();
  chopsticks.addBox([0.15, 0.38, 0], [0.03, 0.95, 0.03], 0.2, 0.42);
  chopsticks.addBox([0.22, 0.42, 0.05], [0.03, 0.95, 0.03], -0.15, 0.32);
  parts.push({ name: "GoldenChopsticks", builder: chopsticks, color: [1.0, 0.82, 0.40, 1], metallic: 0.95, roughness: 0.14 });

  const crest = new MeshBuilder();
  crest.addTube(
    Array.from({ length: 33 }, (_, i) => {
      const a = (i / 32) * Math.PI * 2;
      return [Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0];
    }),
    0.032,
    8
  );
  parts.push({ name: "GoldCrest", builder: crest, color: [0.83, 0.69, 0.22, 1], metallic: 0.92, roughness: 0.2 });
  return parts;
}

const outDir = path.resolve(process.cwd(), "public/models");
fs.mkdirSync(outDir, { recursive: true });

const manifest = [
  ["veg-chowmin.glb", createChowminParts({ egg: false, chicken: false, dark: false }, 101)],
  ["egg-chowmin.glb", createChowminParts({ egg: true, chicken: false, dark: false }, 102)],
  ["chicken-chowmin.glb", createChowminParts({ egg: false, chicken: true, dark: true }, 103)],
  ["special-veg-chowmin.glb", createChowminParts({ egg: false, chicken: false, dark: false }, 104)],
  ["special-non-veg-chowmin.glb", createChowminParts({ egg: true, chicken: true, dark: true }, 105)],
  ["veg-roll.glb", createRollParts({ egg: false, chicken: false, lachha: false }, 106)],
  ["egg-roll.glb", createRollParts({ egg: true, chicken: false, lachha: false }, 107)],
  ["lachha-egg-roll.glb", createRollParts({ egg: true, chicken: false, lachha: true }, 108)],
  ["chicken-egg-roll.glb", createRollParts({ egg: true, chicken: true, lachha: false }, 109)],
  ["lachha-egg-roll-60.glb", createRollParts({ egg: true, chicken: false, lachha: true }, 110)],
  ["chicken-chilli.glb", createChickenChilliParts(111)],
  ["manchurian.glb", createManchurianParts(112)],
  ["logo-3d.glb", createLogoParts()],
];

for (const [filename, parts] of manifest) {
  const glb = buildGlbFromPrimitives(parts);
  const fullPath = path.join(outDir, filename);
  fs.writeFileSync(fullPath, glb);
  console.log(`Generated ${filename} (${(glb.length / 1024).toFixed(1)} KB)`);
}
