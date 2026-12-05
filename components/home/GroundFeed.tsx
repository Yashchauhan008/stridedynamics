"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Camera-down "flight feed": the ground slowly slides and turns under the drone,
 * and feature points lock on, track and drop off — what VPS actually sees.
 * Stands in for the hero flight loop until real footage is in MEDIA.heroVideo.
 */
/** `craft`: an element over the feed that should fly against the ground motion. Its `--hd` (deg) is kept
 *  pointing opposite to the way the ground slides under it, so the ground streams past the aircraft. */
export default function GroundFeed({ src = "/images/ground.jpg", onCount, density = 220, tone = "dark", tracking = true, craft }: { src?: string; onCount?: (n: number) => void; density?: number; tone?: "dark" | "light" | "cam"; tracking?: boolean; craft?: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const trackRef = useRef(tracking);
  useEffect(() => { trackRef.current = tracking; }, [tracking]);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const img = new Image();
    img.src = src;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // light = washed-out map on paper (light theme hero); dark = night-vision look (proof dashboard)
    const C = tone === "light"
      ? { bg: "#f3f1ec", wash: "rgba(243, 241, 236, .66)", track: "#e85d2f", lock: "#0b0f14" }
      : tone === "cam"
        ? { bg: "#1b211c", wash: null, track: "#ff7a45", lock: "#ffffff" }
        : { bg: "#1b211c", wash: null, track: "#c9f26b", lock: "#ffffff" };

    // deterministic pseudo-random feature points in image space
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const pts = Array.from({ length: density }, (_, i) => ({
      x: rnd() * 1920,
      y: rnd() * 1100,
      off: rnd() * 9,
      life: 2.5 + rnd() * 4,
      lock: i % 11 === 0,
      id: String(100 + i).slice(-3),
    }));

    let w = 0, h = 0, dpr = 1, raf = 0, visible = true, lastCount = -1, lastEmit = 0;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);

    // camera pose at time t: slow survey drift inside the image + a gentle yaw
    const pose = (t: number) => {
      const zoom = Math.max(w / 1920, h / 1100) * 1.9;
      return {
        cx: 960 + Math.sin(t * 0.031) * 420 + Math.sin(t * 0.011) * 120,
        cy: 550 + Math.sin(t * 0.023 + 1.3) * 230,
        a: Math.sin(t * 0.017) * 0.35,
        z: zoom,
      };
    };
    const project = (p: ReturnType<typeof pose>, x: number, y: number) => {
      const dx = (x - p.cx) * p.z, dy = (y - p.cy) * p.z;
      const c = Math.cos(p.a), s = Math.sin(p.a);
      return [w / 2 + dx * c - dy * s, h / 2 + dx * s + dy * c];
    };

    const unproject = (p: ReturnType<typeof pose>, sx: number, sy: number) => {
      const dx = sx - w / 2, dy = sy - h / 2;
      const c = Math.cos(p.a), s = Math.sin(p.a);
      return [p.cx + (dx * c + dy * s) / p.z, p.cy + (-dx * s + dy * c) / p.z];
    };
    let vx = 0, vy = -1;

    const draw = (ms: number) => {
      const t = ms / 1000 + 40;
      const p = pose(t), prev = pose(t - 0.5);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, w, h);
      if (img.complete && img.naturalWidth) {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(p.a);
        ctx.scale(p.z, p.z);
        ctx.translate(-p.cx, -p.cy);
        ctx.drawImage(img, 0, 0, 1920, 1100);
        ctx.restore();
      }
      if (C.wash) { ctx.fillStyle = C.wash; ctx.fillRect(0, 0, w, h); }
      ctx.font = "10px ui-monospace, monospace";
      let n = 0;
      for (const f of trackRef.current ? pts : []) {
        const phase = (t + f.off) % 9;
        if (phase > f.life) continue;
        const [x, y] = project(p, f.x, f.y);
        if (x < 8 || y < 8 || x > w - 8 || y > h - 8) continue;
        n++;
        const fade = Math.min(1, phase * 3, (f.life - phase) * 3);
        const [px, py] = project(prev, f.x, f.y);
        ctx.globalAlpha = 0.55 * fade;
        ctx.strokeStyle = C.track;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
        ctx.globalAlpha = 0.9 * fade;
        ctx.fillStyle = C.track;
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
        if (f.lock) {
          ctx.strokeStyle = C.lock;
          ctx.globalAlpha = 0.85 * fade;
          const r = 9;
          ctx.beginPath();
          ctx.moveTo(x - r, y - r + 4); ctx.lineTo(x - r, y - r); ctx.lineTo(x - r + 4, y - r);
          ctx.moveTo(x + r - 4, y - r); ctx.lineTo(x + r, y - r); ctx.lineTo(x + r, y - r + 4);
          ctx.moveTo(x + r, y + r - 4); ctx.lineTo(x + r, y + r); ctx.lineTo(x + r - 4, y + r);
          ctx.moveTo(x - r + 4, y + r); ctx.lineTo(x - r, y + r); ctx.lineTo(x - r, y + r - 4);
          ctx.stroke();
          ctx.fillStyle = C.lock;
          ctx.fillText(`F-${f.id}`, x + r + 4, y + 3);
        }
      }
      ctx.globalAlpha = 1;
      const el = craft?.current;
      if (el) {
        // ground velocity on screen under the aircraft; the aircraft heads the other way
        const r = el.getBoundingClientRect(), b = cv.getBoundingClientRect();
        const sx = r.left + r.width / 2 - b.left, sy = r.top + r.height / 2 - b.top;
        const [gx, gy] = unproject(prev, sx, sy);
        const [nx, ny] = project(p, gx, gy);
        const dx = nx - sx, dy = ny - sy;
        if (Math.hypot(dx, dy) > 0.05) { vx += (dx - vx) * 0.04; vy += (dy - vy) * 0.04; }
        el.style.setProperty("--hd", `${((Math.atan2(-vy, -vx) * 180) / Math.PI + 90).toFixed(1)}deg`);
      }
      if (onCount && ms - lastEmit > 400 && n !== lastCount) { onCount(n); lastCount = n; lastEmit = ms; }
    };

    const loop = (ms: number) => {
      if (visible && !document.hidden) draw(ms);
      raf = requestAnimationFrame(loop);
    };
    img.onload = () => draw(performance.now());
    if (reduce) draw(0);
    else raf = requestAnimationFrame(loop);

    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [src, onCount, density, tone, craft]);

  return <canvas ref={ref} className="feed" aria-hidden="true" />;
}
