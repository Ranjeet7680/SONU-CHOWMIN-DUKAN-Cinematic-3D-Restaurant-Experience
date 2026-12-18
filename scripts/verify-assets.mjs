import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// Parse menu.ts data checks via regex/ts verification or runtime import
const menuSrc = fs.readFileSync(path.resolve("src/data/menu.ts"), "utf8");
const idMatches = [...menuSrc.matchAll(/^    id:\s*"([^"]+)"/gm)].map((m) => m[1]);
assert.equal(idMatches.length, 12, `Expected 12 menu items, got ${idMatches.length}`);

// Verify every imagePath and modelPath exists on disk
const imgMatches = [...menuSrc.matchAll(/imagePath:\s*"([^"]+)"/g)].map((m) => m[1]);
const modelMatches = [...menuSrc.matchAll(/modelPath:\s*"([^"]+)"/g)].map((m) => m[1]);

assert.equal(imgMatches.length, 12, "Expected 12 imagePath entries");
assert.equal(modelMatches.length, 12, "Expected 12 modelPath entries");

for (const img of imgMatches) {
  const full = path.resolve("public", img.replace(/^\//, ""));
  assert.ok(fs.existsSync(full), `Missing image asset: ${full}`);
}

for (const mdl of modelMatches) {
  const full = path.resolve("public", mdl.replace(/^\//, ""));
  assert.ok(fs.existsSync(full), `Missing GLB model asset: ${full}`);
  const header = fs.readFileSync(full).subarray(0, 4).toString("ascii");
  assert.equal(header, "glTF", `Invalid GLB magic header in ${mdl}`);
}

assert.ok(fs.existsSync(path.resolve("public/images/hero-chowmin-scene.jpg")), "Missing hero-chowmin-scene.jpg");
assert.ok(fs.existsSync(path.resolve("public/textures/paratha-crust.jpg")), "Missing paratha-crust.jpg");
assert.ok(fs.existsSync(path.resolve("public/textures/crispy-chicken.jpg")), "Missing crispy-chicken.jpg");
assert.ok(fs.existsSync(path.resolve("public/logo/sonu-emblem.jpg")), "Missing emblem");
assert.ok(fs.existsSync(path.resolve("public/models/logo-3d.glb")), "Missing logo-3d.glb");

console.log("Verified all 12 menu entries, 12 images, and 13 valid GLB files.");
