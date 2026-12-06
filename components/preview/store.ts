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

export type Prefs = { hero: string; mount: string; theme: "dark" | "light" };
const DEF: Prefs = { hero: "site", mount: "site", theme: "dark" };
const KEY = "stride-preview";

let state: Prefs = DEF;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { state = { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
  const q = new URLSearchParams(location.search);
  const h = q.get("hero"), m = q.get("mount"), t = q.get("theme");
  if (h && HEROES.some((x) => x.k === h)) state = { ...state, hero: h };
  if (m && MOUNTS.some((x) => x.k === m)) state = { ...state, mount: m };
  if (t === "dark" || t === "light") state = { ...state, theme: t };
}

export function setPrefs(p: Partial<Prefs>) {
  state = { ...state, ...p };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  // shareable link: /?hero=…&mount=…&theme=…
  const u = new URL(location.href);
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
