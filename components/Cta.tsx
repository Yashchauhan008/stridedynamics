import Link from "next/link";
import type { ReactNode } from "react";
import SplitHead from "@/components/motion/SplitHead";

/** Closing band: Centurion "REQUEST A BRIEFING." scale, topo lines behind. One button only. */
export default function Cta({ title, text, button = "Talk to engineering", href = "/contact" }: { title: ReactNode | ReactNode[]; text: string; button?: string; href?: string }) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <section className="cta">
      <svg className="topo" viewBox="0 0 1200 500" preserveAspectRatio="none" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M-20 ${90 + i * 40}C200 ${40 + i * 44} 380 ${170 + i * 30} 600 ${110 + i * 40}S1000 ${30 + i * 46} 1220 ${120 + i * 38}`} />
        ))}
      </svg>
      <div className="wrap">
        <div>
          <p className="label reveal">{"// Talk to us"}</p>
          <SplitHead lines={lines} className="cta-h" />
          <p className="reveal" style={{ transitionDelay: "200ms" }}>{text}</p>
        </div>
        <Link href={href} className="btn btn-ink lg reveal">{button} <span className="ar">→</span></Link>
      </div>
    </section>
  );
}
