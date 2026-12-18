"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Observes whether a container is within or near the viewport so heavy WebGL
 * canvases mount only when needed and release GPU contexts when scrolled away.
 */
export function useInViewport(
  ref: RefObject<Element | null>,
  rootMargin = "320px 0px"
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin, threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return inView;
}
