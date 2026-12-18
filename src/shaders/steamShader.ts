export const steamVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;
  varying float vProgress;

  void main() {
    float t = fract(uTime * 0.18 + aPhase);
    vProgress = t;

    vec3 pos = position;
    pos.y += t * 1.45;
    pos.x += sin(t * 6.2831 + aPhase * 12.0) * (0.08 + t * 0.14);
    pos.z += cos(t * 4.5 + aPhase * 9.0) * (0.06 + t * 0.11);

    vAlpha = sin(t * 3.14159) * 0.36;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize * aScale * (0.75 + t * 1.6) * (1.0 / max(-mvPosition.z, 0.5));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const steamFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r = dot(cxy, cxy);
    if (r > 1.0) discard;
    float soft = pow(1.0 - r, 2.2);
    gl_FragColor = vec4(uColor, soft * vAlpha);
  }
`;
