"use client";

import { useEffect, useRef, useState } from "react";
import { HEROES, MOUNTS, usePrefs, setPrefs, scrollPageBy } from "@/components/preview/store";

/**
 * Client-review panel: pick one of the hero versions and one of the mount versions; the
 * landing page swaps those sections in place and scrolls to them. The choice is kept in
 * localStorage and in the URL (?preview&hero=…&mount=…&theme=…) so a link reproduces it.
 * Only shown in preview mode: open the site once with ?preview (turn off with ?preview=off).
 */
export default function PreviewPanel() {
  const prefs = usePrefs();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const down = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    addEventListener("keydown", key);
    addEventListener("pointerdown", down);
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", down); };
  }, [open]);

  const goHero = () => scrollPageBy(-window.scrollY);
  const goMount = () => {
    const el = document.getElementById("mount");
    if (el) requestAnimationFrame(() => scrollPageBy(el.getBoundingClientRect().top));
  };

  if (!prefs.on) return null;

  const heroName = HEROES.find((h) => h.k === prefs.hero)?.label;
  const mountName = MOUNTS.find((m) => m.k === prefs.mount)?.label;

  return (
    <div ref={box} className={`pv ${open ? "open" : ""}`}>
      {open && (
        <div className="pv-card" role="dialog" aria-label="Preview options">
          <div className="pv-head">
            <b>Preview options</b>
            <button className="pv-x" onClick={() => setOpen(false)} aria-label="Close">×</button>
          </div>

          <div className="pv-grp">
            <div className="pv-lab"><span>Hero</span><button onClick={goHero}>View ↑</button></div>
            <div className="pv-opts">
              {HEROES.map((h) => (
                <button key={h.k} aria-pressed={prefs.hero === h.k} onClick={() => { setPrefs({ hero: h.k }); goHero(); }}>
                  <b>{h.label}</b><small>{h.sub}</small>
                </button>
              ))}
            </div>
            {prefs.hero !== "site" && (
              <div className="pv-seg" role="group" aria-label="Hero theme">
                {(["dark", "light"] as const).map((t) => (
                  <button key={t} aria-pressed={prefs.theme === t} onClick={() => setPrefs({ theme: t })}>{t === "dark" ? "Dark" : "Light"}</button>
                ))}
              </div>
            )}
          </div>

          <div className="pv-grp">
            <div className="pv-lab"><span>Mount section</span><button onClick={goMount}>View ↓</button></div>
            <div className="pv-opts">
              {MOUNTS.map((m) => (
                <button key={m.k} aria-pressed={prefs.mount === m.k} onClick={() => { setPrefs({ mount: m.k }); goMount(); }}>
                  <b>{m.label}</b><small>{m.sub}</small>
                </button>
              ))}
            </div>
          </div>
          <p className="pv-note">Your choice is saved in the page link, so you can share it.</p>
        </div>
      )}
      <button className="pv-fab" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <i aria-hidden="true" />
        <span>Preview</span>
        <small>{heroName} / {mountName}</small>
      </button>
    </div>
  );
}
