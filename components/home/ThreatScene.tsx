"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import GroundFeed from "@/components/home/GroundFeed";

/**
 * Problem-section scenes in the hero's mission-map style, over the live camera feed (12 s loop).
 *  jam:   S-1 (with VPS) locks on vision and holds its route; U-2 (no VPS) loses GNSS, wobbles off and is lost.
 *  spoof: inside the spoofing zone U-2's reported position (green, "GNSS OK") keeps following the plan
 *         while the real aircraft slides smoothly off course. S-1 detects the spoof and switches to VPS.
 */
type Mode = "jam" | "spoof";
const LOOP = 12;
const W = 800, H = 470;
const ZONE = { x: 400, y: 235, r: 130 };
const A = { x0: 30, y0: 410, x1: 770, y1: 70 };
const B = { x0: 770, y0: 420, x1: 40, y1: 60 };
const U2_END = 0.82;

type Route = typeof A;
type Pt = { x: number; y: number };
const lerp = (r: Route, s: number): Pt => ({ x: r.x0 + (r.x1 - r.x0) * s, y: r.y0 + (r.y1 - r.y0) * s });
const inZone = (p: Pt) => Math.hypot(p.x - ZONE.x, p.y - ZONE.y) < ZONE.r;
const crossings = (r: Route) => {
  let enter = -1, exit = -1;
  for (let s = 0; s <= 1; s += 0.002) {
    const z = inZone(lerp(r, s));
    if (z && enter < 0) enter = s;
    if (!z && enter >= 0 && exit < 0) exit = s;
  }
  return { enter, exit };
};
const AX = crossings(A);
const BX = crossings(B);
const BP = (() => { const dx = B.x1 - B.x0, dy = B.y1 - B.y0, l = Math.hypot(dx, dy); return { px: -dy / l, py: dx / l }; })();

const u2At = (mode: Mode, s0: number): Pt => {
  const s = Math.min(s0, U2_END);
  const p = lerp(B, s);
  if (s <= BX.enter) return p;
  const k = s - BX.enter;
  // jammed: erratic drift; spoofed: smooth, confident turn off course
  const off = mode === "jam" ? 300 * k * k + Math.sin(k * 40) * 5 * Math.min(1, k * 8) : 380 * k * k;
  const side = mode === "jam" ? 1 : -1;
  return { x: p.x + BP.px * off * side, y: p.y + BP.py * off * side };
};

const heading = (a: Pt, b: Pt) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90;
const trail = (f: (s: number) => Pt, from: number, to: number) => {
  const pts: string[] = [];
  for (let s = from; s < to; s += 0.01) { const p = f(s); pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`); }
  const p = f(to); pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  return pts.join(" ");
};

function Tag({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <g className="tag">
      <rect x={x} y={y} width={text.length * 7.2 + 14} height="18" />
      <text x={x + 7} y={y + 13}>{text}</text>
    </g>
  );
}

function Plane({ p, deg, tone, tag, wobble, ghost, below }: { p: Pt; deg: number; tone: string; tag: string; wobble?: boolean; ghost?: boolean; below?: boolean }) {
  return (
    <g transform={`translate(${p.x} ${p.y})`} className={`ac ${tone} ${ghost ? "ghost" : ""}`}>
      <rect className="box" x="-26" y="-21" width="52" height="42" />
      <Tag x={-26} y={below ? 23 : -40} text={tag} />
      <g transform={`rotate(${deg})`}>
        <g className={wobble ? "wob" : undefined}>
          <path className="plane" d="M0 -13v22M-11 -2h22M-5 8h10" />
          <path className="plane-b" d="M0 -13l1.4 3v18l-1.4 3-1.4-3v-18z" />
        </g>
      </g>
    </g>
  );
}

export default function ThreatScene({ mode }: { mode: Mode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(LOOP * 0.62);
  const [n, setN] = useState(0);
  const onCount = useCallback((c: number) => setN(c), []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, visible = false, last = 0, clock = 0;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(ref.current!);
    const tick = (ms: number) => {
      const dt = last ? (ms - last) / 1000 : 0;
      last = ms;
      if (visible) { clock = (clock + dt) % LOOP; setT(clock); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const s = t / LOOP;
  const s1In = s >= AX.enter && s <= AX.exit;
  const s1Alert = s1In && s < AX.enter + 0.05;
  const s1Tag = !s1In ? "S-1 · GNSS" : s1Alert ? (mode === "jam" ? "S-1 · SEARCHING" : "S-1 · SPOOF DETECTED") : "S-1 · VPS LOCK";
  const s1Tone = !s1In ? "ok" : s1Alert ? "bad" : "lock";
  const p1 = lerp(A, s), p1b = lerp(A, Math.min(1, s + 0.01));

  // U-2 starts a little later so the two never meet in the zone at the same moment
  const s2 = Math.max(0, (s - 0.12) / 0.88);
  const u2 = (k: number) => u2At(mode, k);
  const p2 = u2(s2), p2b = u2(s2 + 0.01);
  const lost = s2 > BX.enter;
  const down = s2 >= U2_END;
  const believed = lerp(B, Math.min(s2, U2_END)); // spoof: where U-2 thinks it is
  const lostAt = lerp(B, BX.enter);
  const u2Err = lost ? Math.hypot(p2.x - believed.x, p2.y - believed.y) * 0.25 : 0.3;
  const u2Tag = mode === "jam" ? (lost ? "U-2 · LOST" : "U-2 · GNSS") : lost ? "U-2 · REAL POSITION" : "U-2 · GNSS";

  return (
    <div className={`ts ts-${mode}`} ref={ref} aria-hidden="true">
      <GroundFeed onCount={onCount} tone="cam" density={140} tracking={s1In && !s1Alert} />
      <svg className="hv-map ts-map" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        <g className="zone">
          <circle cx={ZONE.x} cy={ZONE.y} r={ZONE.r} className="area" />
          <circle cx={ZONE.x} cy={ZONE.y} r="24" className="pulse">
            <animate attributeName="r" from="20" to={ZONE.r} dur="2.6s" repeatCount="indefinite" />
            <animate attributeName="opacity" from=".8" to="0" dur="2.6s" repeatCount="indefinite" />
          </circle>
          {mode === "jam" ? (
            <path className="tower" d={`M${ZONE.x - 8} ${ZONE.y + 14}L${ZONE.x} ${ZONE.y - 10}L${ZONE.x + 8} ${ZONE.y + 14}M${ZONE.x - 4} ${ZONE.y + 4}h8`} />
          ) : (
            <g className="tower">
              <path d={`M${ZONE.x} ${ZONE.y + 14}V${ZONE.y - 6}M${ZONE.x - 9} ${ZONE.y - 12}a12 12 0 0 1 18 0M${ZONE.x - 14} ${ZONE.y - 17}a19 19 0 0 1 28 0`} />
            </g>
          )}
          <circle cx={ZONE.x} cy={ZONE.y - 12} r="2.6" className="tip" />
          <text x={ZONE.x} y={ZONE.y + ZONE.r - 14} textAnchor="middle" className="zlabel">{mode === "jam" ? "GNSS JAMMING ZONE" : "GNSS SPOOFING ZONE"}</text>
        </g>

        <path className="plan" d={`M${A.x0} ${A.y0}L${A.x1} ${A.y1}`} />
        <path className="plan" d={`M${B.x0} ${B.y0}L${B.x1} ${B.y1}`} />
        <polyline className="trail s1" points={trail((k) => lerp(A, k), 0, s)} />
        <polyline className="trail u2a" points={trail(u2, 0, Math.min(s2, BX.enter))} />
        {lost && <polyline className={`trail u2b ${mode === "spoof" ? "smooth" : ""}`} points={trail(u2, BX.enter, Math.min(s2, U2_END))} />}
        {lost && (
          <g className="lostmark" transform={`translate(${lostAt.x} ${lostAt.y})`}>
            <circle r="5" /><text x="9" y="16">{mode === "jam" ? "GNSS LOST" : "FAKE SIGNAL"}</text>
          </g>
        )}

        {/* spoof: the position U-2 reports (looks healthy) vs where it really is */}
        {mode === "spoof" && lost && (
          <>
            <path className="gap" d={`M${believed.x} ${believed.y}L${p2.x} ${p2.y}`} />
            <Plane p={believed} deg={heading(lerp(B, 0), lerp(B, 1))} tone="ok" tag="U-2 · GNSS OK" ghost />
          </>
        )}

        <Plane p={p1} deg={heading(p1, p1b)} tone={s1Tone} tag={s1Tag} />
        {down ? (
          <g className="down" transform={`translate(${p2.x} ${p2.y})`}>
            <path d="M-8 -8l16 16M8 -8l-16 16" />
            <Tag x={-26} y={-34} text={mode === "jam" ? "U-2 · MISSION LOST" : "U-2 · OFF COURSE"} />
          </g>
        ) : (
          <Plane p={p2} deg={heading(p2, p2b)} tone={lost ? "bad" : "ok"} tag={u2Tag} wobble={lost && mode === "jam"} below={mode === "spoof" && lost} />
        )}
      </svg>
      <div className="ts-tele mono">
        <span><b className="o">S-1</b> with VPS · {s1Alert ? "1.2" : "0.4"} m{s1In && !s1Alert ? ` · ${n || "—"} features` : ""}</span>
        <span><b className="r">U-2</b> no VPS · {u2Err.toFixed(u2Err < 10 ? 1 : 0)} m{mode === "spoof" && lost ? " · reports OK" : ""}</span>
      </div>
    </div>
  );
}
