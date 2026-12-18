"use client";

import { useEffect, useRef } from "react";

export function MicroInteractions() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, window.scrollY / max) * 100 : 0;
      if (barRef.current) {
        barRef.current.style.width = `${pct.toFixed(2)}%`;
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full bg-gradient-to-r from-[#D4AF37] via-[#FFD166] to-[#FF8214]"
        style={{ width: "0%" }}
      />
    </div>
  );
}
