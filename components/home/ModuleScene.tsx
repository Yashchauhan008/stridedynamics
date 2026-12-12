"use client";

import { useEffect, useRef, useState } from "react";
import type { MountScene } from "@/components/home/mount3d/engine";
import { PAUSE_ANCHOR } from "@/components/home/FlightPause";

/**
 * "One box. Bolt it under." — pinned scroll scene, studio-rendered in three.js
 * (ported from demos/mount-3d-3.html). Scroll mounts the Stride VPS module under the
 * chosen airframe, then the ground below is scanned. The toggle swaps airframes and
 * auto-plays the mount. The heading and steps are plain HTML, so they render server-side.
 * Once the mount is done, the airframe takes off, stops at #fly-stop (in the pinned product lineup), then lands on #fly-pad
 * (drawn on a fixed overlay canvas appended to <body>, so no ancestor can clip it).
 */
const STEPS = [
  { h: "All-in-one", p: "Cameras, edge computer, IMU and barometer in a single sealed module." },
  { h: "Plug and play", p: "Slides onto a belly mount. Wire it to the flight controller, set a few params." },
  { h: "Locked on", p: "Clamped and powered. Same module, same mount, any frame." },
  { h: "Backs up GNSS", p: "Downward cameras track the ground and take over when satellites go quiet." },
];

const FRAMES = [
  { k: "VTOL", title: "Fixed-wing VTOL", icon: <path d="M12 3v18M3 11h18M8 20h8M7 7v8M17 7v8" /> },
  { k: "Quad", title: "Quadcopter", icon: <><path d="M6 6l12 12M18 6L6 18" /><circle cx="5" cy="5" r="2.6" /><circle cx="19" cy="5" r="2.6" /><circle cx="5" cy="19" r="2.6" /><circle cx="19" cy="19" r="2.6" /></> },
  { k: "Hex", title: "Hexacopter", icon: <><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" /><circle cx="12" cy="3" r="2" /><circle cx="12" cy="21" r="2" /><circle cx="4.2" cy="7.5" r="2" /><circle cx="19.8" cy="7.5" r="2" /><circle cx="4.2" cy="16.5" r="2" /><circle cx="19.8" cy="16.5" r="2" /></> },
];

export default function ModuleScene() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const tracks = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const engine = useRef<MountScene | null>(null);
  const [sel, setSel] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const pad = document.getElementById("fly-pad"), stop = document.getElementById("fly-stop");
    const hold = stop?.closest("section") ?? null;
    // the flight needs the product lineup pinned (it unpins on short screens)
    const fly = pad && stop && hold && !matchMedia("(max-height: 640px)").matches ? Object.assign(document.createElement("canvas"), { className: "m3-fly" }) : null;
    if (fly) { fly.setAttribute("aria-hidden", "true"); document.body.append(fly); }
    import("@/components/home/mount3d/engine").then(({ createMountScene }) => {
      if (cancelled || !canvas.current || !section.current || !stage.current || !hud.current || !tracks.current || !list.current) return;
      engine.current = createMountScene({
        canvas: canvas.current,
        section: section.current,
        stage: stage.current,
        steps: Array.from(list.current.children) as HTMLElement[],
        hud: hud.current,
        hudTracks: tracks.current,
        onReady: () => setReady(true),
        flight: fly && pad && stop && hold ? { canvas: fly, pad, stop, hold, pause: document.getElementById("fly-pause"), pauseAnchor: PAUSE_ANCHOR } : undefined,
      });
    });
    return () => { cancelled = true; engine.current?.dispose(); engine.current = null; fly?.remove(); };
  }, []);

  const pick = (i: number) => { setSel(i); engine.current?.select(i); };

  return (
    <section ref={section} className="m3" aria-labelledby="m3-h">
      <div ref={stage} className="m3-stage">
        <canvas ref={canvas} className={ready ? "on" : ""} aria-label="Studio render: the Stride VPS module mounts under the airframe and its downward cameras scan the ground" />
        <div ref={hud} className="m3-hud mono" aria-hidden="true">
          <div className="tag"><b>Stride VPS · Vision lock</b><span>Tracks <em ref={tracks}>000</em>/400 · GNSS off</span></div>
        </div>
        <div className="wrap m3-copy">
          <p className="m3-kick mono">One module · any airframe</p>
          <h3 id="m3-h" className="h3">One box.<br />Bolt it <em>under.</em></h3>
          <ol ref={list} className="m3-steps">
            {STEPS.map((s, i) => (
              <li key={s.h}>
                <span className="n mono">0{i + 1}</span>
                <div><b>{s.h}</b><p>{s.p}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <div className="m3-pick" role="group" aria-label="Choose airframe">
          {FRAMES.map((f, i) => (
            <button key={f.k} aria-pressed={sel === i} title={f.title} onClick={() => pick(i)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{f.icon}</svg><span>{f.k}</span>
            </button>
          ))}
          <i />
          <button className="rp" title="Replay mount" aria-label="Replay mount animation" onClick={() => engine.current?.replay()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" /></svg>
          </button>
        </div>
      </div>
    </section>
  );
}
