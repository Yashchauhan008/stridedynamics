/** Native <details> accordion (Arkin / Vector style, numbered). Height animates where the browser supports it. */
export default function Faq({ items, openFirst = true }: { items: readonly { q: string; a: string }[]; openFirst?: boolean }) {
  return (
    <div className="faq">
      {items.map((f, i) => (
        <details className="qa" key={f.q} open={openFirst && i === 0}>
          <summary><span className="qn mono">{String(i + 1).padStart(2, "0")}</span><span className="qq">{f.q}</span><span className="pl" aria-hidden="true" /></summary>
          <p className="a">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
