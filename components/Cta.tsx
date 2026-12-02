import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import SplitHead from "@/components/motion/SplitHead";
import { MEDIA } from "@/lib/data";

/** Closing band: Karta-style faded photo that runs down into the footer, Centurion-scale heading, one button. */
export default function Cta({ title, text, button = "Talk to engineering", href = "/contact" }: { title: ReactNode | ReactNode[]; text: string; button?: string; href?: string }) {
  const parts = Array.isArray(title) ? title : [title];
  // One heading line: all parts side by side.
  const lines = [<>{parts.map((l, i) => <Fragment key={i}>{i ? " " : ""}{l}</Fragment>)}</>];
  return (
    <section className="cta" data-p="view">
      <div className="cta-bg" aria-hidden="true">
        <Image src={MEDIA.ctaImage} alt="" fill sizes="100vw" />
      </div>
      <svg className="topo" viewBox="0 0 1200 500" preserveAspectRatio="none" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M-20 ${90 + i * 40}C200 ${40 + i * 44} 380 ${170 + i * 30} 600 ${110 + i * 40}S1000 ${30 + i * 46} 1220 ${120 + i * 38}`} />
        ))}
      </svg>
      <div className="wrap">
        <div>
          <SplitHead lines={lines} className="cta-h" />
          <p className="reveal" style={{ transitionDelay: "200ms" }}>{text}</p>
        </div>
        <Link href={href} className="btn btn-or lg reveal">{button} <span className="ar">→</span></Link>
      </div>
    </section>
  );
}
