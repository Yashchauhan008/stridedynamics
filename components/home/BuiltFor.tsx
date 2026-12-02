"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

/** Theseus "For OEMs / For program offices / For operators" — one notched panel, tabs swap the story. */
const TABS = [
  {
    k: "For drone OEMs",
    h: "Will it fit my drone?",
    li: ["Works with ArduPilot and PX4", "Low weight, low power draw", "Our engineers help you integrate"],
    cta: "Check my airframe", href: "/contact?type=oem",
    img: "/images/cad.jpg", alt: "CAD drawing of the VPS module mounted on a multirotor", pos: "50% 50%",
  },
  {
    k: "For defence & security",
    h: "Does it hold up in the field?",
    li: ["Keeps navigating through jamming and spoofing", "Made in India, end to end", "Field-tested with Indian users"],
    cta: "Request a briefing", href: "/contact?type=defence",
    img: "/images/ground.jpg", alt: "Top-down view of terrain the way the VPS camera sees it", pos: "40% 45%",
  },
  {
    k: "For operators",
    h: "Will my team need retraining?",
    li: ["Same GCS, same workflow", "Indoors, mines, under canopy", "Plug in and fly"],
    cta: "See case studies", href: "/case-studies",
    img: "/images/module.png", alt: "Stride VPS module", pos: "50% 50%",
  },
];

export default function BuiltFor() {
  const [i, setI] = useState(0);
  const t = TABS[i];
  return (
    <div className="bf reveal">
      <div className="bf-tabs" role="tablist" aria-label="Who it's for">
        {TABS.map((x, k) => (
          <button key={x.k} role="tab" id={`bf-t${k}`} aria-selected={k === i} aria-controls="bf-panel" className={k === i ? "on" : ""} onClick={() => setI(k)}>
            {x.k}
          </button>
        ))}
      </div>
      <div className="bf-panel" role="tabpanel" id="bf-panel" aria-labelledby={`bf-t${i}`} key={i}>
        <div className="bf-copy">
          <h3>{t.h}</h3>
          <ul>{t.li.map((l) => <li key={l}>{l}</li>)}</ul>
          <Link href={t.href} className="btn btn-or">{t.cta} <span className="ar">→</span></Link>
        </div>
        <div className={`bf-img ${t.img.endsWith(".png") ? "light" : ""}`}>
          <Image src={t.img} alt={t.alt} fill sizes="(max-width: 900px) 92vw, 50vw" style={{ objectFit: t.img.endsWith(".png") ? "contain" : "cover", objectPosition: t.pos }} />
        </div>
      </div>
    </div>
  );
}
