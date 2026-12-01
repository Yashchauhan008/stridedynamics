"use client";

import { useState } from "react";

const TABS = ["All", "Electronics", "Assembly", "Testing"] as const;
/** TODO: replace placeholders with real facility photos (same lighting, 4:3). */
const ITEMS = [
  { tag: "Electronics", label: "Electronics bench" },
  { tag: "Assembly", label: "Module assembly" },
  { tag: "Testing", label: "Bench testing" },
  { tag: "Testing", label: "Flight test" },
  { tag: "Electronics", label: "PCB inspection" },
  { tag: "Assembly", label: "Mechanical fit-out" },
];

export default function Gallery() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const shown = ITEMS.filter((i) => tab === "All" || i.tag === tab);
  return (
    <>
      <div className="tabs" role="group" aria-label="Filter facility photos">
        {TABS.map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      <div className="gallery">
        {shown.map((i) => <div className="ph" key={i.label}>{i.label}<br />photo</div>)}
      </div>
    </>
  );
}
