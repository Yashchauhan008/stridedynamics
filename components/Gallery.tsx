"use client";

import { useEffect, useState } from "react";

const TABS = ["All", "Flight", "Ground", "Assembly", "Team"] as const;
const ITEMS = [
  { tag: "Flight", src: "/images/team/p1.jpg", label: "VTOL in flight", pos: "50% 40%" },
  { tag: "Ground", src: "/images/team/p2.jpg", label: "Ground station setup", pos: "50% 50%" },
  { tag: "Flight", src: "/images/team/p7.jpg", label: "Hand-launch field test", pos: "50% 50%" },
  { tag: "Assembly", src: "/images/team/p8.jpg", label: "Compute module assembly", pos: "50% 50%" },
  { tag: "Ground", src: "/images/team/p5.jpg", label: "Rooftop link test", pos: "50% 50%" },
  { tag: "Flight", src: "/images/team/p4.jpg", label: "Night flight test", pos: "70% 50%" },
  { tag: "Ground", src: "/images/team/p3.jpg", label: "Night bench test", pos: "50% 50%" },
  { tag: "Team", src: "/images/team/p6.jpg", label: "The team in the field", pos: "50% 50%" },
];

export default function Gallery() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [open, setOpen] = useState<number | null>(null);
  const shown = ITEMS.filter((i) => tab === "All" || i.tag === tab);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % shown.length));
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o - 1 + shown.length) % shown.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, shown.length]);

  const cur = open === null ? null : shown[open];
  return (
    <>
      <div className="tabs" role="group" aria-label="Filter facility photos">
        {TABS.map((t) => <button key={t} aria-pressed={tab === t} onClick={() => { setTab(t); setOpen(null); }}>{t}</button>)}
      </div>
      <div className="gallery">
        {shown.map((i, n) => (
          <button className="gph" key={i.src} onClick={() => setOpen(n)} aria-label={`Enlarge: ${i.label}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={i.src} alt={i.label} loading="lazy" style={{ objectPosition: i.pos }} />
            <span>{i.label}</span>
          </button>
        ))}
      </div>
      {cur && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={cur.label} onClick={() => setOpen(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cur.src} alt={cur.label} onClick={(e) => e.stopPropagation()} />
          <p>{cur.label}</p>
          <button className="lb-x" aria-label="Close" onClick={() => setOpen(null)}>×</button>
        </div>
      )}
    </>
  );
}
