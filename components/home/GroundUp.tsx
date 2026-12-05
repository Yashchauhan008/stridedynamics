"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

/**
 * Vector Technics expanding panels: one open, the rest collapse to a vertical label.
 * Hover or tap to open. Wording follows the DG-CD deck, "05 Key Developments".
 */
const img = (src: string, alt: string, pos = "50% 50%") => (
  <Image src={src} alt={alt} fill sizes="(max-width: 900px) 92vw, 60vw" style={{ objectFit: "cover", objectPosition: pos }} />
);

/** Illustrative CV layer over the aerial photo: tracked features + the matched map tile. Same 16:9 frame and "cover" crop as the photo. */
const KP = Array.from({ length: 46 }, (_, i) => {
  const r = (n: number) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  return { x: Math.round(80 + r(1) * 1440), y: Math.round(60 + r(2) * 780), inTile: false, d: (Math.round(r(3) * 30) / 10).toFixed(1) };
}).map((p) => ({ ...p, inTile: p.x > 560 && p.x < 1040 && p.y > 220 && p.y < 560 }));

function CvOverlay() {
  return (
    <svg className="gu-cv" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect className="tile" x="560" y="220" width="480" height="340" />
      <path className="tc" d="M560 252v-32h32M1008 220h32v32M1040 528v32h-32M592 560h-32v-32" />
      <text className="tl" x="560" y="204">Map tile · matched</text>
      {KP.filter((p) => p.inTile).map((p, i) => <line key={`l${i}`} className="ml" x1={800} y1={390} x2={p.x} y2={p.y} />)}
      {KP.map((p, i) => (
        <g key={i} className={p.inTile ? "kp on" : "kp"} style={{ animationDelay: `${p.d}s` }}>
          <path d={`M${p.x - 7} ${p.y}h14M${p.x} ${p.y - 7}v14`} />
        </g>
      ))}
      <circle className="ctr" cx="800" cy="390" r="9" />
    </svg>
  );
}

const PANELS: { k: string; h: string; p: string; art: ReactNode }[] = [
  {
    k: "Mechanical", h: "Enclosure & optics design.", p: "SWaP-optimised housings, sensor mounts, heat pathways and field-rugged assemblies, built for UAV constraints.",
    art: img("/images/vps-render.jpg", "Render of the Stride VPS Mini enclosure", "50% 45%"),
  },
  {
    k: "Electrical", h: "Embedded & PCBs.", p: "Custom high-speed carrier boards that bring together compute, sensors, power management and I/O, for scale, reliability and signal integrity.",
    art: img("/images/team/p8.jpg", "Engineer assembling Stride compute modules on the bench", "60% 55%"),
  },
  {
    k: "Software & algorithm", h: "Computer vision & AI map matching.", p: "Visual-inertial odometry, AI map matching and onboard autonomy: the algorithmic core of the VPS and of the modules that come next.",
    art: (
      <>
        {img("/images/aerial-punjab.jpg", "Top-down aerial view of farm fields, with tracked feature points and a matched map tile drawn over it")}
        <CvOverlay />
        <span className="gu-credit mono">Photo: Bhullargraphic, <a href="https://commons.wikimedia.org/wiki/File:Aerial_view_of_agricultural_fields_in_Punjab,_India.jpg" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></span>
      </>
    ),
  },
];

export default function GroundUp() {
  const [open, setOpen] = useState(0);
  return (
    <div className="gu reveal">
      {PANELS.map((x, k) => (
        <article
          key={x.k}
          className={`gu-p ${k === open ? "on" : ""}`}
          onMouseEnter={() => setOpen(k)}
          onFocus={() => setOpen(k)}
          onClick={() => setOpen(k)}
          tabIndex={0}
          aria-current={k === open ? "true" : undefined}
        >
          <div className="gu-art">{x.art}</div>
          <div className="gu-shade" />
          <span className="gu-v mono">{x.k}</span>
          <div className="gu-c">
            <h3>{x.h}</h3>
            <p>{x.p}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
