import type { ReactNode } from "react";
import SplitHead from "@/components/motion/SplitHead";

/**
 * Section heading used on every page: one real heading (rises in line by line) and an optional note.
 * `kicker`: a short, specific section name above the heading (no numbers, no generic "The problem").
 * Pass `title` as an array for explicit lines.
 */
export default function Head({ title, note, kicker, as = "h2" }: { title: ReactNode | ReactNode[]; note?: ReactNode; kicker?: string; as?: "h1" | "h2" }) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <div className="head">
      {kicker && <p className="kicker">{kicker}</p>}
      <SplitHead as={as} lines={lines} />
      {note && <p className="reveal" style={{ transitionDelay: "200ms" }}>{note}</p>}
    </div>
  );
}
