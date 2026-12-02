"use client";

import { useEffect, useRef } from "react";

/**
 * Counts up when scrolled into view. The real number is in the server HTML,
 * so it never gets stuck at "0" (planning doc §7: Endure Air / Arkin mistake).
 */
export default function Count({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const target = Number(value.replace(/[^0-9]/g, ""));
    if (!target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fmt = (n: number) => (value.includes(",") ? n.toLocaleString("en-IN") : String(n));
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const dur = 1600;
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 4);
        el.textContent = fmt(Math.round(target * eased));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref}>{value}</span>;
}
