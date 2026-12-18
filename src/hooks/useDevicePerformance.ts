"use client";

import { useEffect, useState } from "react";

export interface DevicePerformanceProfile {
  webglSupported: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  dpr: [number, number];
  particleScale: number;
}

export function useDevicePerformance(): DevicePerformanceProfile {
  const [profile, setProfile] = useState<DevicePerformanceProfile>({
    webglSupported: true,
    isMobile: false,
    reducedMotion: false,
    dpr: [1, 1.75],
    particleScale: 1,
  });

  useEffect(() => {
    const checkWebGL = (): boolean => {
      try {
        const canvas = document.createElement("canvas");
        const gl =
          canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
          canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
          canvas.getContext("experimental-webgl");
        return Boolean(gl);
      } catch {
        return false;
      }
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const width = window.innerWidth;
      const isMobile = width < 768;
      const hardwareConcurrency = navigator.hardwareConcurrency || 4;
      const lowTier = isMobile || hardwareConcurrency <= 4;

      setProfile({
        webglSupported: checkWebGL(),
        isMobile,
        reducedMotion: motionQuery.matches,
        dpr: isMobile ? [1, 1.25] : lowTier ? [1, 1.5] : [1, 2],
        particleScale: isMobile ? 0.45 : lowTier ? 0.7 : 1,
      });
    };

    update();
    window.addEventListener("resize", update, { passive: true });
    motionQuery.addEventListener("change", update);
    return () => {
      window.removeEventListener("resize", update);
      motionQuery.removeEventListener("change", update);
    };
  }, []);

  return profile;
}
