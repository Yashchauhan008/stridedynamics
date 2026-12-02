"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { PcbArt, MatchArt } from "@/components/Art";

/**
 * Vector Technics expanding panels: one open, the rest collapse to a vertical label.
 * Hover or tap to open. Wording follows the DG-CD deck, "05 Key Developments".
 */
const PANELS: { k: string; h: string; p: string; art: ReactNode }[] = [
  {
    k: "Mechanical", h: "Enclosure & optics design.", p: "SWaP-optimised housings, sensor mounts, heat pathways and field-rugged assemblies, built for UAV constraints.",
    art: <Image src="/images/cad.jpg" alt="CAD drawing of the VPS module on a multirotor" fill sizes="(max-width: 900px) 92vw, 60vw" style={{ objectFit: "cover" }} />,
  },
  { k: "Electrical", h: "Embedded & PCBs.", p: "Custom high-speed carrier boards that bring together compute, sensors, power management and I/O, for scale, reliability and signal integrity.", art: <PcbArt /> },
  { k: "Software & algorithm", h: "Computer vision & AI map matching.", p: "Visual-inertial odometry, AI map matching and onboard autonomy: the algorithmic core of the VPS and of the modules that come next.", art: <MatchArt /> },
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
