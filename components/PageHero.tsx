import type { ReactNode } from "react";
import SplitHead from "@/components/motion/SplitHead";

/** Inner-page hero: Beijan grid paper + corner brackets, title rises in line by line. */
export default function PageHero({ label, title, lead, children }: { label: string; title: ReactNode | ReactNode[]; lead?: ReactNode; children?: ReactNode }) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <section className="phero">
      <div className="phero-grid" aria-hidden="true" />
      <div className="wrap">
        <p className="label reveal">{label}</p>
        <SplitHead as="h1" className="h1" lines={lines} />
        {lead && <p className="lead reveal" style={{ transitionDelay: "250ms" }}>{lead}</p>}
        {children && <div className="reveal" style={{ transitionDelay: "350ms" }}>{children}</div>}
      </div>
    </section>
  );
}
