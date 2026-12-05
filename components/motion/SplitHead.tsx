import type { ReactNode } from "react";

/**
 * Headline that rises in line by line behind a mask (Centurion / Sarus style).
 * Pass `lines` — each entry is one visual line. Text is real HTML, so SEO and no-JS are fine.
 */
export default function SplitHead({
  lines,
  as: Tag = "h2",
  className = "h2",
  delay = 0,
}: {
  lines: ReactNode[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  delay?: number;
}) {
  return (
    <Tag className={`sh ${className}`}>
      {lines.map((l, i) => (
        <span className="ln" key={i}>
          <span style={{ transitionDelay: `${delay + i * 90}ms` }}>{l}</span>
        </span>
      ))}
    </Tag>
  );
}
