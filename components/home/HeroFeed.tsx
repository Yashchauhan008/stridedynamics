"use client";

import { useCallback, useState } from "react";
import GroundFeed from "@/components/home/GroundFeed";

/**
 * Hero background: real flight loop when we have it, otherwise the live ground feed.
 * Overlay: radar-sweep crosshair (Theseus / Beijan) + stacked HUD readouts (Theseus).
 */
export default function HeroFeed({ video, poster }: { video: string | null; poster: string }) {
  const [n, setN] = useState(0);
  const onCount = useCallback((c: number) => setN(c), []);
  return (
    <div className="hero-media" aria-hidden="true">
      {video ? <video src={video} poster={poster} autoPlay muted loop playsInline /> : <GroundFeed onCount={onCount} />}
      <div className="hero-shade" />
      <div className="xhair">
        <div className="sweep" />
        <svg viewBox="0 0 400 400">
          <circle cx="200" cy="200" r="198" />
          <circle cx="200" cy="200" r="130" className="dash" />
          <circle cx="200" cy="200" r="60" />
          <path d="M200 0v70M200 330v70M0 200h70M330 200h70" />
          <path d="M188 200h24M200 188v24" className="c" />
        </svg>
        <span className="lock">VPS · POSITION LOCK</span>
      </div>
      <div className="hud-stack">
        <div><small>GNSS</small><b className="bad"><i />Denied</b></div>
        <div><small>Position source</small><b>Vision</b></div>
        <div><small>Features tracked</small><b className="num">{n || "—"}</b></div>
      </div>
      <div className="frame-br" />
    </div>
  );
}
