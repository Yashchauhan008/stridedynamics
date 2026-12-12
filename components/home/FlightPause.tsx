"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

/**
 * A scroll "freeze" between the product lineup and the flight test, mid-flight for the airframe that flies
 * down from the "One box" scene (ModuleScene). It's an empty spacer: while you scroll through it, the section
 * above is shifted down and the one below is shifted up by exactly what you scrolled, so the screen holds
 * still, and the flight subtracts the same distance (see mount3d/engine.ts), so the airframe hovers in place.
 * Meanwhile a short "ad break" plays: the page blurs (the airframe stays sharp above it), a big title
 * rises in at the top right and exits on a little more scroll, then the page carries on as before. Once you're past it, nothing is
 * shifted any more, so later pinned sections behave normally.
 *
 * The freeze starts when the spacer's top (the lineup's bottom) reaches `--anchor` of the viewport height.
 * On small or short screens, and with reduced motion, the spacer has no height and nothing happens.
 */
export const PAUSE_ANCHOR = 0.55;

/** Scroll px swallowed by the pause so far (0 … its height). Shared with the flight engine. */
export function pauseConsumed(el: HTMLElement) {
  const h = el.offsetHeight;
  if (!h) return 0;
  return Math.min(h, Math.max(0, innerHeight * PAUSE_ANCHOR - el.getBoundingClientRect().top));
}

const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default function FlightPause() {
  const spacer = useRef<HTMLDivElement>(null);
  const ad = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = spacer.current, box = ad.current, veil = box?.querySelector<HTMLElement>(".veil");
    const above = el?.previousElementSibling as HTMLElement | null, below = el?.nextElementSibling as HTMLElement | null;
    if (!el || !box || !veil || !above || !below) return;
    let state = "";
    const update = () => {
      const F = el.offsetHeight, c = pauseConsumed(el);
      // hold the screen: above moves down with the scroll, below closes the gap the spacer opened
      above.style.transform = F && c > 0 ? `translateY(${c}px)` : "";
      below.style.transform = F && c < F ? `translateY(${c - F}px)` : "";
      const p = F ? c / F : 0;
      // the veil (blur + wash) follows the scroll; the type plays its own timed entrance and exit
      const v = ss(0, 0.14, p) * (1 - ss(0.86, 1, p));
      box.style.setProperty("--v", String(v));
      const f = v > 0.001 ? `blur(${(v * 18).toFixed(2)}px) saturate(${(1 - v * 0.35).toFixed(3)})` : "";
      veil.style.backdropFilter = f; veil.style.setProperty("-webkit-backdrop-filter", f);
      box.style.setProperty("--p", String(ss(0.06, 0.86, p)));
      const next = p > 0.86 ? "out" : p > 0.06 ? "in" : "";
      if (next !== state) {
        state = next;
        box.classList.toggle("in", next === "in"); box.classList.toggle("out", next === "out");
        box.toggleAttribute("inert", next !== "in");
      }
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update); removeEventListener("resize", update);
      above.style.transform = ""; below.style.transform = "";
    };
  }, []);

  const lines = ["Why doesn\u2019t", "this drone", "lose its", "position?"];
  return (
    // the ad lives inside the spacer, so the spacer's neighbours are the two sections it holds still
    <div id="fly-pause" ref={spacer} className="fly-pause">
      <div ref={ad} className="fly-ad" role="note" inert>
        <div className="veil" />
        <div className="ad-in">
          <p className="k mono"><i />Stride Dynamics VPS</p>
          <h2 className="t">
            {lines.map((l, i) => <span key={l} className={i === 3 ? "or" : undefined} style={{ ["--i" as string]: i }}><b>{l}</b></span>)}
          </h2>
          <p className="b">Because it&apos;s flying on Stride Dynamics VPS. Downward cameras lock onto the ground and hold its position, even when GNSS goes dark.</p>
          <Link href="/contact" className="btn btn-or">Book yours <span className="ar">→</span></Link>
        </div>
        <div className="ad-go mono"><span>Scroll to continue</span><i /></div>
      </div>
    </div>
  );
}
