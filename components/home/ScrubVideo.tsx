"use client";

import { useEffect, useRef, useState } from "react";

const SRC = "/videos/vps-mount.mp4";
const POSTER = "/videos/vps-mount-poster.jpg";
/** Airframes in the footage, with the share of the clip each one gets. */
const FRAMES = [
  { k: "Fixed-wing VTOL", to: 0.34 },
  { k: "Hybrid VTOL", to: 0.68 },
  { k: "Multirotor", to: 1.01 },
];

/**
 * The CAD footage of the module mounting onto three airframes.
 * Desktop: scrubbed by the pinned section's scroll progress (--p), so the module bolts on as you scroll.
 * Mobile / reduced motion: plays as a muted loop.
 */
export default function ScrubVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [seg, setSeg] = useState(0);

  useEffect(() => {
    const v = ref.current;
    const host = v?.closest<HTMLElement>("[data-p]");
    if (!v || !host) return;
    const still = window.matchMedia("(max-width: 900px), (prefers-reduced-motion: reduce)");
    let raf = 0;
    let last = -1;
    const tick = () => {
      const p = parseFloat(host.style.getPropertyValue("--p")) || 0;
      const t = Math.min(1, Math.max(0, (p - 0.06) / 0.8)); // hold first frame at entry, last frame before unpin
      if (Math.abs(t - last) > 0.002 && v.duration) {
        v.currentTime = t * (v.duration - 0.04);
        last = t;
        setSeg(FRAMES.findIndex((f) => t < f.to));
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (still.matches) {
        v.loop = true;
        v.play().catch(() => {});
      } else {
        v.pause();
        raf = requestAnimationFrame(tick);
      }
    };
    start();
    still.addEventListener("change", start);
    return () => { cancelAnimationFrame(raf); still.removeEventListener("change", start); };
  }, []);

  return (
    <div className="ms-vid">
      <video ref={ref} src={SRC} poster={POSTER} muted playsInline preload="auto" aria-label="CAD footage: the Stride VPS module slides up and mounts under a fixed-wing VTOL, a hybrid VTOL and a multirotor" />
      <ul className="ms-frames mono" aria-hidden="true">
        {FRAMES.map((f, i) => <li key={f.k} className={i === seg ? "on" : ""}>{f.k}</li>)}
      </ul>
    </div>
  );
}
