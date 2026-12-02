"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { PcbArt, MatchArt } from "@/components/Art";

/**
 * Vector Technics expanding panels: one open, the rest collapse to a vertical label.
 * Hover or tap to open. Images per the page notes: machining, PCB traces, software matching.
 */
const PANELS: { k: string; h: string; p: string; art: ReactNode }[] = [
  {
    k: "Mechanical", h: "Enclosures built for flight.", p: "Designed and machined in-house: light, rigid, cool. We change the shape the week a customer needs it.",
    art: <Image src="/images/cad.jpg" alt="CAD drawing of the VPS module on a multirotor" fill sizes="(max-width: 900px) 92vw, 60vw" style={{ objectFit: "cover" }} />,
  },
  { k: "Embedded", h: "Our own boards and firmware.", p: "Electronics and real-time firmware tuned for navigation, so nothing between the camera and the autopilot is a black box.", art: <PcbArt /> },
  { k: "Software", h: "Pixels in. Position out.", p: "Feature tracking and map matching that turn what the camera sees into a position the autopilot trusts.", art: <MatchArt /> },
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
          <span className="gu-v mono">0{k + 1} / {x.k}</span>
          <div className="gu-c">
            <span className="mono">0{k + 1} / {x.k}</span>
            <h3>{x.h}</h3>
            <p>{x.p}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
