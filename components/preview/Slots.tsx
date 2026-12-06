"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePrefs, scrollPageBy } from "@/components/preview/store";

/** Forward wheel / "next" messages from an embedded demo to this page. */
function useEmbedMessages(frame: React.RefObject<HTMLIFrameElement | null>, onNext: () => void) {
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow || !e.data || e.data.pv !== 1) return;
      if (e.data.t === "wheel") scrollPageBy(e.data.dy);
      if (e.data.t === "next") onNext();
    };
    addEventListener("message", on);
    return () => removeEventListener("message", on);
  }, [frame, onNext]);
}

const nextSection = () => scrollPageBy(window.innerHeight - window.scrollY);

/** Hero slot: the live hero, or a full-screen demo hero. */
export function HeroSlot({ children }: { children: ReactNode }) {
  const { hero, theme } = usePrefs();
  const frame = useRef<HTMLIFrameElement>(null);
  useEmbedMessages(frame, nextSection);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("pv-hero-demo", hero !== "site");
    return () => root.classList.remove("pv-hero-demo");
  }, [hero]);
  if (hero === "site") return <>{children}</>;
  return (
    <section className="pv-hero" data-theme={theme} aria-label="Hero preview">
      <iframe ref={frame} key={hero + theme} src={`/preview/${hero}?embed=hero&theme=${theme}`} title="Hero preview" />
    </section>
  );
}

/** Mount slot: the live ModuleScene, or a demo pinned in a tall section and driven by this page's scroll. */
export function MountSlot({ children }: { children: ReactNode }) {
  const { mount } = usePrefs();
  const wrap = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const last = useRef(-1);
  useEmbedMessages(frame, () => wrap.current && scrollPageBy(wrap.current.getBoundingClientRect().bottom));
  useEffect(() => {
    if (mount === "site") return;
    let raf = 0;
    const tick = () => {
      const el = wrap.current, w = frame.current?.contentWindow;
      if (el && w) {
        const r = el.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
        const p = Math.min(1, Math.max(0, -r.top / span));
        if (Math.abs(p - last.current) > 0.0005 && r.top < innerHeight * 1.5 && r.bottom > -innerHeight * 0.5) { last.current = p; w.postMessage({ pv: 1, t: "p", p }, location.origin); }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mount]);
  return (
    <div id="mount" className="pv-mount-anchor">
      {mount === "site" ? children : (
        <section ref={wrap} className="pv-mount" aria-label="Mount preview">
          <div className="pv-mount-stick">
            <iframe ref={frame} key={mount} src={`/preview/${mount}?embed=mount`} title="Mount preview" onLoad={() => { last.current = -1; }} />
          </div>
        </section>
      )}
    </div>
  );
}
