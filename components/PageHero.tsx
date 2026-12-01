import type { ReactNode } from "react";

export default function PageHero({ label, title, lead, children }: { label: string; title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <section className="phero">
      <div className="wrap">
        <p className="label">{label}</p>
        <h1 className="h1">{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
