"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * "Who flies with Stride." — three audiences on one notched dark panel.
 * Left: big numbered selectors with an auto-advance progress bar (pauses on hover/focus,
 * off with reduced motion). Right: full-bleed field photo stage that crossfades, with HUD
 * corners, a caption and the answer laid over it.
 */
const TABS = [
  {
    k: "Drone OEMs",
    q: "Will it fit my drone?",
    a: "Stride VPS connects to the ArduPilot or PX4 flight controller you already ship. Our engineers help with the mount, the wiring and the params.",
    li: ["ArduPilot and PX4", "Low weight, low power", "Integration support"],
    stat: { v: "20+", l: "Airframes integrated" },
    cta: "Check my airframe", href: "/contact?type=oem",
    img: "/images/team/p1.jpg", cap: "Integration · VTOL flight test", alt: "Fixed-wing VTOL drone in flight during an integration test", pos: "50% 35%",
  },
  {
    k: "Defence & security",
    q: "Does it hold up in the field?",
    a: "When satellites are jammed or spoofed, the module keeps feeding the autopilot a position from what its cameras see on the ground.",
    li: ["Jamming and spoofing", "Made in India, end to end", "Field-tested with Indian users"],
    stat: { v: "1,000+", l: "Flight hours logged" },
    cta: "Request a briefing", href: "/contact?type=defence",
    img: "/images/team/p7.jpg", cap: "Field · hand-launch test", alt: "Fixed-wing drone being hand-launched during a field test", pos: "35% 50%",
  },
  {
    k: "Operators",
    q: "Will my team need retraining?",
    a: "Your pilots keep the same ground station and the same mission plans. The module works in the background and takes over when GNSS drops.",
    li: ["Same GCS, same workflow", "Indoors, mines, under canopy", "Plug in and fly"],
    stat: { v: "50+", l: "Units delivered" },
    cta: "See case studies", href: "/case-studies",
    img: "/images/team/p2.jpg", cap: "Ground station · pre-flight", alt: "Operators setting up a ground station next to a VTOL drone", pos: "50% 60%",
  },
];

export default function BuiltFor() {
  const [i, setI] = useState(0);
  const [run, setRun] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const t = TABS[i];

  // only auto-advance while the panel is on screen
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className="bf reveal" data-run={run || undefined}>
      <div className="bf-tabs" role="tablist" aria-label="Who it's for">
        {TABS.map((x, k) => (
          <button
            key={x.k} role="tab" id={`bf-t${k}`} aria-selected={k === i} aria-controls="bf-panel"
            className={k === i ? "on" : ""} onClick={() => setI(k)}
          >
            <span className="n mono">0{k + 1}</span>
            <span className="tx"><b>{x.k}</b><small>{x.q}</small></span>
            <span className="ar" aria-hidden="true">→</span>
            {k === i && <i className="bar" onAnimationEnd={() => setI((k + 1) % TABS.length)} />}
          </button>
        ))}
        <div className="bf-stat" key={`s${i}`}>
          <b>{t.stat.v}</b><span className="mono">{t.stat.l}</span>
        </div>
      </div>

      <div className="bf-stage" role="tabpanel" id="bf-panel" aria-labelledby={`bf-t${i}`}>
        {TABS.map((x, k) => (
          <div key={x.img} className={`bf-ph ${k === i ? "on" : ""}`} aria-hidden={k !== i}>
            <Image src={x.img} alt={x.alt} fill sizes="(max-width: 900px) 92vw, 62vw" style={{ objectFit: "cover", objectPosition: x.pos }} />
          </div>
        ))}
        <div className="bf-hud mono" aria-hidden="true">
          <i /><i /><i /><i />
          <span className="cap" key={`c${i}`}><em />{t.cap}</span>
          <span className="idx">0{i + 1} / 0{TABS.length}</span>
        </div>
        <div className="bf-copy" key={i}>
          <p className="kick mono">For {t.k.toLowerCase()}</p>
          <h3>{t.q}</h3>
          <p className="a">{t.a}</p>
          <ul>{t.li.map((l) => <li key={l} className="mono">{l}</li>)}</ul>
          <Link href={t.href} className="btn btn-or">{t.cta} <span className="ar">→</span></Link>
        </div>
      </div>
    </div>
  );
}
