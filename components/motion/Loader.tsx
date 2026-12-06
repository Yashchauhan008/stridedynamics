"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * First-visit intro (once per browser session). The inline script in app/layout adds
 * `html.wait` before paint; this screen counts up while the page (and, on home, the 3D hero)
 * gets ready, then lifts like a curtain. Removing `wait` releases the hero reveal (app/motion.css).
 */
export const INTRO_KEY = "stride-intro";
const MIN_MS = 1500, MAX_MS = 5000;

export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);
  const state = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("wait")) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now(), needHero = !!document.querySelector(".h3d");
    let pageOk = document.readyState === "complete", heroOk = !needHero || !!(window as unknown as { __heroReady?: boolean }).__heroReady;
    let shown = 0, raf = 0;
    const onLoad = () => { pageOk = true; };
    const onHero = () => { heroOk = true; };
    addEventListener("load", onLoad);
    addEventListener("stride:hero-ready", onHero);

    const finish = () => {
      try { sessionStorage.setItem(INTRO_KEY, "1"); } catch {}
      root.current?.classList.add("out");
      setTimeout(() => html.classList.remove("wait"), reduce ? 0 : 320);
      setTimeout(() => root.current?.remove(), 1400);
    };
    const frame = (now: number) => {
      const el = now - t0, ok = (pageOk && heroOk) || el > MAX_MS || !html.classList.contains("wait"); // last: the layout failsafe fired
      // ease towards 90% while waiting, run to 100% once everything is ready
      const goal = ok && el > (reduce ? 0 : MIN_MS) ? 100 : Math.min(90, (el / MIN_MS) * 90);
      shown += (goal - shown) * (ok ? 0.16 : 0.06);
      if (goal === 100 && shown > 99.5) shown = 100;
      const v = Math.round(shown);
      if (num.current) num.current.textContent = String(v).padStart(3, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${shown / 100})`;
      if (state.current) state.current.textContent = v < 40 ? "GNSS · no signal" : v < 100 ? "Vision · acquiring" : "Vision · locked";
      if (shown === 100) { root.current?.classList.add("lock"); setTimeout(finish, 380); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      // no un-hold here: a remount (dev Strict Mode) picks the intro back up; the layout script has an 8s failsafe
      cancelAnimationFrame(raf); removeEventListener("load", onLoad); removeEventListener("stride:hero-ready", onHero);
    };
  }, []);

  return (
    <div ref={root} className="ldr" aria-hidden="true">
      <div className="ldr-in">
        <Image src="/images/logo.png" alt="" width={264} height={77} priority className="ldr-logo" />
        <div className="ldr-row mono">
          <span ref={state}>GNSS · no signal</span>
          <span><span ref={num}>000</span>%</span>
        </div>
        <div className="ldr-track"><i ref={bar} /></div>
      </div>
    </div>
  );
}
