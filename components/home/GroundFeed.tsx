"use client";

import { useEffect, useRef } from "react";

/**
 * Camera-down "flight feed": the ground slowly slides and turns under the drone,
 * and feature points lock on, track and drop off — what VPS actually sees.
 * Stands in for the hero flight loop until real footage is in MEDIA.heroVideo.
 */
export default function GroundFeed({ src = "/images/ground.jpg", onCount, density = 220 }: { src?: string; onCount?: (n: number) => void; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const img = new Image();
    img.src = src;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

    const draw = (ms: number) => {
      const t = ms / 1000 + 40;
      const p = pose(t), prev = pose(t - 0.5);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#1b211c";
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
      ctx.font = "10px ui-monospace, monospace";
      let n = 0;
      for (const f of pts) {
        const phase = (t + f.off) % 9;
        if (phase > f.life) continue;
        const [x, y] = project(p, f.x, f.y);
        if (x < 8 || y < 8 || x > w - 8 || y > h - 8) continue;
        n++;
        const fade = Math.min(1, phase * 3, (f.life - phase) * 3);
        const [px, py] = project(prev, f.x, f.y);
        ctx.globalAlpha = 0.55 * fade;
        ctx.strokeStyle = "#c9f26b";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
        ctx.globalAlpha = 0.9 * fade;
        ctx.fillStyle = "#c9f26b";
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
        if (f.lock) {
          ctx.strokeStyle = "#ffffff";
          ctx.globalAlpha = 0.85 * fade;
          const r = 9;
          ctx.beginPath();
          ctx.moveTo(x - r, y - r + 4); ctx.lineTo(x - r, y - r); ctx.lineTo(x - r + 4, y - r);
          ctx.moveTo(x + r - 4, y - r); ctx.lineTo(x + r, y - r); ctx.lineTo(x + r, y - r + 4);
          ctx.moveTo(x + r, y + r - 4); ctx.lineTo(x + r, y + r); ctx.lineTo(x + r - 4, y + r);
          ctx.moveTo(x - r + 4, y + r); ctx.lineTo(x - r, y + r); ctx.lineTo(x - r, y + r - 4);
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.fillText(`F-${f.id}`, x + r + 4, y + 3);
        }
      }
      ctx.globalAlpha = 1;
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
  }, [src, onCount, density]);

  return <canvas ref={ref} className="feed" aria-hidden="true" />;
}
