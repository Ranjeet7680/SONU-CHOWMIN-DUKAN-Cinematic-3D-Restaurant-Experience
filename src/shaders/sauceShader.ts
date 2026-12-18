export const sauceVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uTurbulence;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave1 = sin(pos.x * 5.0 + uTime * 2.4) * cos(pos.y * 4.0 - uTime * 1.8);
    float wave2 = sin(pos.z * 6.5 - uTime * 3.1) * 0.5;
    pos += normal * (wave1 + wave2) * uTurbulence;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const sauceFragmentShader = /* glsl */ `
  uniform vec3 uBaseColor;
  uniform vec3 uHighlightColor;
  uniform float uGloss;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    vec3 L1 = normalize(vec3(2.0, 3.0, 2.5));
    vec3 L2 = normalize(vec3(-2.5, 1.5, -1.5));

    float diff = max(dot(N, L1), 0.0) * 0.7 + max(dot(N, L2), 0.0) * 0.3;
    vec3 H1 = normalize(L1 + V);
    float spec1 = pow(max(dot(N, H1), 0.0), uGloss);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    vec3 color = uBaseColor * (0.28 + diff * 0.85)
               + uHighlightColor * spec1 * 1.15
               + uHighlightColor * fresnel * 0.45;

    gl_FragColor = vec4(color, 0.96);
  }
`;
