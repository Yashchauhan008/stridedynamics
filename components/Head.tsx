import type { ReactNode } from "react";
import SplitHead from "@/components/motion/SplitHead";

/**
 * Section heading used on every page: one real heading (rises in line by line) and an optional note.
 * No eyebrow labels or section numbers (meeting, 2 Dec 2026).
 * Pass `title` as an array for explicit lines.
 */
export default function Head({ title, note, as = "h2" }: { title: ReactNode | ReactNode[]; note?: ReactNode; as?: "h1" | "h2" }) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <div className="head">
      <SplitHead as={as} lines={lines} />
      {note && <p className="reveal" style={{ transitionDelay: "200ms" }}>{note}</p>}
    </div>
  );
}
