"use client";

import { useEffect, useRef, useState } from "react";

type CursorLabel = "" | "ROTATE" | "EXPLORE" | "SCROLL" | "ORDER";

export function MagneticCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<CursorLabel>("");

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;

    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest?.("[data-cursor]") as HTMLElement | null;
      const mode = cursorEl?.getAttribute("data-cursor");
      if (mode === "rotate") setLabel("ROTATE");
      else if (mode === "explore") setLabel("EXPLORE");
      else if (mode === "scroll") setLabel("SCROLL");
      else if (mode === "order") setLabel("ORDER");
      else setLabel("");
    };

    const loop = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      {/* Outer interpolated outline / context label */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-50 hidden items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-200 lg:flex ${
          label
            ? "h-16 w-16 border-[#FFD166] bg-[#03070D]/80 text-[10px] font-bold tracking-[0.16em] text-[#FFD166] backdrop-blur-sm"
            : "h-8 w-8 border-[#D4AF37]/50 bg-[#FFD166]/5"
        }`}
      >
        {label}
      </div>

      {/* Inner gold dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-50 hidden h-1.5 w-1.5 rounded-full bg-[#FFD166] lg:block ${
          label ? "opacity-0" : "opacity-100"
        }`}
      />
    </>
  );
}
