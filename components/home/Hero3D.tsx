"use client";

import { useEffect, useRef, useState } from "react";
import type { HeroScene } from "@/components/home/hero3d/engine";

/**
 * Home hero background: studio-rendered VTOL with the Stride VPS module scanning the ground
 * (three.js, loaded after hydration). Fills the hero; the paper veil keeps the headline readable.
 */
export default function Hero3D() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const tracks = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false, scene: HeroScene | null = null;
    import("@/components/home/hero3d/engine").then(({ createHeroScene }) => {
      const host = wrap.current?.parentElement;
      if (cancelled || !host || !canvas.current || !hud.current || !tracks.current) return;
      scene = createHeroScene({ canvas: canvas.current, host, hud: hud.current, tracks: tracks.current, onReady: () => { setReady(true); (window as unknown as { __heroReady?: boolean }).__heroReady = true; dispatchEvent(new Event("stride:hero-ready")); } });
    });
    return () => { cancelled = true; scene?.dispose(); };
  }, []);

  return (
    <div ref={wrap} className="h3d" aria-hidden="true">
      <canvas ref={canvas} className={ready ? "on" : ""} />
      <div className="h3d-veil" />
      <div ref={hud} className="h3d-hud mono"><b>Stride VPS · Vision lock</b><span>Tracks <em ref={tracks}>000</em>/400 · GNSS off</span></div>
    </div>
  );
}
