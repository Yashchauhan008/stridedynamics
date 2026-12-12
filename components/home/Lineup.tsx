"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/data";
import Status from "@/components/Status";

/**
 * Beijan "Three systems. One platform." — the section pins, and as you scroll
 * the huge product name, the render and the side stats swap 01 → 02 → 03.
 * Sightec: every product carries an "Advantage" and a "Best for".
 * Below 900px it unpins into a simple stack (all three rendered, no JS needed).
 */
export default function Lineup({ products }: { products: Product[] }) {
  const ref = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);

  useEffect(() => {
    const el = ref.current!;
    let raf = 0;
    const tick = () => {
      const r = el.getBoundingClientRect();
      const p = Math.min(0.999, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      const next = Math.floor(p * products.length);
      setI((cur) => (cur === next ? cur : next));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [products.length]);

  return (
    <section ref={ref} className="lu pin" data-p="pin" style={{ ["--n" as string]: products.length }} aria-label="Product lineup">
      <div className="pin-in">
        <div className="wrap lu-top">
          <p className="lu-count mono">
            <b>0{i + 1}</b> / 0{products.length}
            <span className="lu-bar"><i style={{ transform: `scaleX(${(i + 1) / products.length})` }} /></span>
            <span className="hint">Scroll to deploy</span>
          </p>
        </div>
        <div className="lu-stage">
          {/* stop for the airframe flying down from the "One box" scene (ModuleScene): left of the title, on its rule */}
          <div id="fly-stop" className="fly-stop" aria-hidden="true" />
          {products.map((p, k) => (
            <article key={p.slug} className={`lu-item ${k === i ? "on" : ""} ${k < i ? "past" : ""} ${p.dark ? "dark" : ""}`}>
              <h3 className="lu-name" aria-label={p.name}>
                {p.name.split("").map((c, j) => <span key={j} style={{ transitionDelay: `${j * 35}ms` }}>{c === " " ? "\u00a0" : c}</span>)}
              </h3>
              <div className="wrap lu-grid">
                <div className="lu-l">
                  <p className="mode mono">{p.mode}</p>
                  <Status s={p.status} />
                  <p className="tl">{p.tagline}</p>
                  <p className="sum">{p.summary}</p>
                  <div className="lu-kv"><b>Advantage</b><span>{p.edge}</span></div>
                  <div className="lu-kv"><b>Best for</b><span>{p.bestFor}</span></div>
                  <Link href={`/products/${p.slug}`} className="btn btn-ink sm">{p.status === "Shipping" ? "See specs" : "See progress"} <span className="ar">→</span></Link>
                </div>
                <div className="lu-img">
                  <span className="bk tl" /><span className="bk tr" /><span className="bk bl" /><span className="bk br" />
                  {/* TODO: each product's own render */}
                  <Image src="/images/module.png" alt={`${p.name} module render`} width={1800} height={1200} sizes="(max-width: 900px) 90vw, 46vw" />
                </div>
                <dl className="lu-r">
                  <div><dt>Light</dt><dd>{p.light}</dd></div>
                  <div><dt>Airframes</dt><dd>{p.airframes}</dd></div>
                  <div><dt>Range</dt><dd>{p.range}</dd></div>
                  <div><dt>Answers</dt><dd>“{p.question}”</dd></div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
