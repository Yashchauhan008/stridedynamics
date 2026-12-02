import type { ReactNode } from "react";
import SplitHead from "@/components/motion/SplitHead";

/**
 * Section heading used on every page.
 * Arkin: small "[ 01 ] label" + huge ghost number behind. Centurion: title rises in line by line.
 * Pass `title` as an array for explicit lines.
 */
export default function Head({ no, label, title, note, as = "h2" }: { no?: string; label: string; title: ReactNode | ReactNode[]; note?: ReactNode; as?: "h1" | "h2" }) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <div className="head">
      {no && <span className="ghost" aria-hidden="true">{no}</span>}
      <div>
        <p className="label reveal">{no && <b>[ {no} ]</b>}{label}</p>
        <SplitHead as={as} lines={lines} />
      </div>
      {note && <p className="reveal" style={{ transitionDelay: "200ms" }}>{note}</p>}
    </div>
  );
}
