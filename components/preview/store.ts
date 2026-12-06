"use client";

import { useSyncExternalStore } from "react";

/** Client-review preview options: which hero and which mount section the landing page shows. */
export const HEROES = [
  { k: "site", label: "Current", sub: "Live site hero" },
  { k: "hero-dark", label: "A · Dark", sub: "Dark, camera feed" },
  { k: "hero-hud", label: "B · HUD", sub: "Jam → vision lock story" },
  { k: "hero-mission", label: "C · Mission", sub: "Map, GNSS vs VPS" },
  { k: "hero-3d", label: "D · 3D", sub: "3D aircraft scanning" },
] as const;

export const MOUNTS = [
  { k: "mount-1", label: "1 · 3D model", sub: "Simple 3D, scroll to mount" },
  { k: "mount-2", label: "2 · Studio", sub: "Studio render + readout" },
  { k: "site", label: "3 · Studio + scan", sub: "Live site version" },
  { k: "mount-4", label: "4 · Line art", sub: "Original drawing" },
] as const;

export type Prefs = { on: boolean; hero: string; mount: string; theme: "dark" | "light" };
const DEF: Prefs = { on: false, hero: "site", mount: "site", theme: "dark" };
const KEY = "stride-preview";
const ON_KEY = "stride-preview-on";

let state: Prefs = DEF;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  const q = new URLSearchParams(location.search);
  // Preview mode is opt-in: a link with ?preview (or ?hero= / ?mount=) turns it on for this browser,
  // ?preview=off turns it off. Everyone else always sees the live site sections and no panel.
  let on = false;
  try {
    if (q.get("preview") === "off") localStorage.removeItem(ON_KEY);
    else if (q.has("preview") || q.has("hero") || q.has("mount")) localStorage.setItem(ON_KEY, "1");
    on = localStorage.getItem(ON_KEY) === "1";
  } catch {}
  if (!on) return;
  try { state = { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || "{}"), on: true }; } catch { state = { ...DEF, on: true }; }
  const h = q.get("hero"), m = q.get("mount"), t = q.get("theme");
  if (h && HEROES.some((x) => x.k === h)) state = { ...state, hero: h };
  if (m && MOUNTS.some((x) => x.k === m)) state = { ...state, mount: m };
  if (t === "dark" || t === "light") state = { ...state, theme: t };
  try { localStorage.setItem(KEY, JSON.stringify({ hero: state.hero, mount: state.mount, theme: state.theme })); } catch {}
}

export function setPrefs(p: Partial<Prefs>) {
  state = { ...state, ...p };
  try { localStorage.setItem(KEY, JSON.stringify({ hero: state.hero, mount: state.mount, theme: state.theme })); } catch {}
  // shareable link: /?preview&hero=…&mount=…&theme=…
  const u = new URL(location.href);
  u.searchParams.set("preview", "1");
  u.searchParams.set("hero", state.hero); u.searchParams.set("mount", state.mount); u.searchParams.set("theme", state.theme);
  history.replaceState(history.state, "", u);
  subs.forEach((f) => f());
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(
    (f) => { subs.add(f); return () => subs.delete(f); },
    () => { load(); return state; },
    () => DEF,
  );
}

/** Scroll the parent page (Lenis if running) by dy. */
export function scrollPageBy(dy: number) {
  const l = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void; targetScroll: number } }).__lenis;
  if (l) l.scrollTo(l.targetScroll + dy);
  else window.scrollBy({ top: dy });
}
