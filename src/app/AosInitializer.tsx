"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type AOS from "aos";

export default function AosInitializer() {
  const pathname = usePathname();
  const aos = useRef<typeof AOS | null>(null);

  useEffect(() => {
    let active = true;
    import("aos").then(({ default: instance }) => {
      if (!active) return;
      aos.current = instance;
      instance.init({
        duration: 600,
        easing: "ease-out-cubic",
        once: true,
        offset: 50,
        disable: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => aos.current?.refreshHard());
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
