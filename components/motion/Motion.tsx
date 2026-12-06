"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

/**
 * One motion engine for the whole site.
 *  - Lenis smooth scroll (Theseus / Beijan / Karta all use it).
 *  - `.reveal`, `.sh` → get `.in` once they enter the viewport.
 *  - `[data-p]` → gets a live `--p` (0..1) scroll progress CSS variable:
 *      data-p="view"  0 when the top enters the bottom of the screen, 1 when the bottom leaves the top
 *      data-p="pin"   progress through a tall section whose child is position:sticky
 *      data-p="draw"  0 at entry, 1 when the element is centred (good for "draw as you scroll")
 *  - `--sp` on <html>: whole-page progress (nav progress line, Beijan style).
 * Everything still reads fine with JS off: CSS defaults show the final state.
 */
export default function Motion() {
  const path = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const popRef = useRef(false);
  const firstRef = useRef(true);

  // New page → start at the top. Lenis keeps its own scroll position, so Next's scroll-to-top
  // alone can land the next page mid-way. Back/forward (popstate) and #anchor links are left alone.
  useEffect(() => {
    const onPop = () => { popRef.current = true; };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useLayoutEffect(() => {
    if (firstRef.current) { firstRef.current = false; return; }
    if (popRef.current) { popRef.current = false; return; }
    if (window.location.hash) return;
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [path]);

  // smooth scroll, once
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const lenis = new Lenis({ duration: 1.15, anchors: { offset: -80 }, autoRaf: true });
    lenisRef.current = lenis;
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis; // used by the preview panel (components/preview)
    document.documentElement.classList.add("has-lenis");
    return () => {
      lenis.destroy();
      lenisRef.current = null;
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      document.documentElement.classList.remove("has-lenis");
    };
  }, []);

  // re-scan on every route change
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let started = false;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    let pEls: HTMLElement[] = [];
    const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const tick = () => {
      const vh = window.innerHeight;
      const max = root.scrollHeight - vh;
      root.style.setProperty("--sp", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
      if (!reduce) {
        for (const el of pEls) {
          const r = el.getBoundingClientRect();
          if (r.bottom < -vh || r.top > vh * 2) continue;
          const mode = el.dataset.p;
          let p: number;
          if (mode === "pin") p = clamp(-r.top / Math.max(1, r.height - vh));
          else if (mode === "draw") p = clamp((vh - r.top) / (vh * 0.5 + r.height * 0.5));
          else p = clamp((vh - r.top) / (vh + r.height));
          el.style.setProperty("--p", p.toFixed(4));
        }
      }
      raf = requestAnimationFrame(tick);
    };

    // Wait until React has hydrated the page (the layout hydrates first), then touch the DOM.
    const seen = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll<HTMLElement>(".reveal, .sh, [data-in]").forEach((el) => {
        if (seen.has(el) || el.classList.contains("in")) return;
        seen.add(el);
        // the hero is the first screen: reveal it on load (html.wait holds it during the intro), not on scroll
        if (reduce || el.closest(".hero")) el.classList.add("in");
        else io.observe(el);
      });
      pEls = Array.from(document.querySelectorAll<HTMLElement>("[data-p]"));
      if (reduce) pEls.forEach((el) => el.style.setProperty("--p", "1"));
    };
    // Pages can stream in after the route change (and the old page stays hidden in the DOM),
    // so keep watching for new elements instead of scanning once.
    let pending = 0;
    const mo = new MutationObserver(() => {
      if (pending) return;
      pending = requestAnimationFrame(() => { pending = 0; scan(); });
    });
    const start = () => {
      if (started) return;
      started = true;
      scan();
      mo.observe(document.body, { childList: true, subtree: true });
      raf = requestAnimationFrame(tick);
    };
    const idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 700 }) : window.setTimeout(start, 120);

    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(pending);
      cancelAnimationFrame(raf);
    };
  }, [path]);

  return null;
}
