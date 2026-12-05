"use client";

import { useCallback, useRef, useState } from "react";
import GroundFeed from "@/components/home/GroundFeed";

/**
 * Light-theme hero background: full-screen downward camera feed, fading into paper behind the headline.
 * The ground slides under the drone and feature points track on it. No jamming loop.
 * Uses the real flight loop instead of the canvas when MEDIA.heroVideo is set.
 */
export default function HeroFeed({ video, poster }: { video: string | null; poster: string }) {
  const [n, setN] = useState(0);
  const craft = useRef<HTMLDivElement>(null);
  const onCount = useCallback((c: number) => setN(c), []);

  return (
    <div className="hv" data-phase="vps" aria-hidden="true">
      <div className="hv-screen">
        {video ? <video src={video} poster={poster} autoPlay muted loop playsInline /> : <GroundFeed onCount={onCount} tone="cam" craft={craft} />}
        <div className="hv-noise" />
        {/* tracked aircraft: held in its lock box while the ground slides underneath */}
        <div className="hv-lock" ref={craft}>
          <span className="tag mono">S-1 · LOCKED</span>
          <span className="box">
            <span className="craft-dir">
              <svg className="craft" viewBox="0 0 60 60">
                <path d="M30 8v40M10 27h40M21 46h18" />
                <path className="body" d="M30 6l2.6 5v34l-2.6 5-2.6-5V11z" />
              </svg>
            </span>
          </span>
        </div>
        <div className="hv-fade" />
        <div className="hv-top mono">
          <span><i className="rec" />CAM 01 · DOWNWARD{video ? "" : ` · ${n || "—"} FEATURES`}</span>
          <span className="chip">VPS LOCK</span>
        </div>
      </div>
    </div>
  );
}
