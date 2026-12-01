import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";

/** Section heading: small index label, big title, optional side note. */
export default function Head({ no, label, title, note, as: Tag = "h2" }: { no?: string; label: string; title: ReactNode; note?: ReactNode; as?: "h1" | "h2" }) {
  return (
    <Reveal className="head">
      <div>
        <p className="label">{no && <b>{no}</b>}{label}</p>
        <Tag className="h2">{title}</Tag>
      </div>
      {note && <p>{note}</p>}
    </Reveal>
  );
}
