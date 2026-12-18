export const flameVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.x += sin(uv.y * 8.0 - uTime * 7.0) * 0.08 * uv.y;
    pos.z += cos(uv.y * 6.0 - uTime * 5.5) * 0.06 * uv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const flameFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    float n = noise(vec2(vUv.x * 5.0, vUv.y * 4.0 - uTime * 3.8));
    float n2 = noise(vec2(vUv.x * 10.0 + 3.0, vUv.y * 7.0 - uTime * 6.2));
    float intensity = (n * 0.65 + n2 * 0.35) * (1.0 - vUv.y);
    float edgeMask = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x);
    float alpha = smoothstep(0.18, 0.75, intensity * edgeMask * 1.6);

    vec3 ember = vec3(1.0, 0.32, 0.05);
    vec3 gold = vec3(1.0, 0.78, 0.25);
    vec3 col = mix(ember, gold, smoothstep(0.35, 0.85, intensity));

    gl_FragColor = vec4(col, alpha * 0.85);
  }
`;
