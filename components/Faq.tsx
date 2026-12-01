/** Native <details> accordion: works without JS, keyboard accessible. */
export default function Faq({ items, openFirst = true }: { items: readonly { q: string; a: string }[]; openFirst?: boolean }) {
  return (
    <div>
      {items.map((f, i) => (
        <details className="qa" key={f.q} open={openFirst && i === 0}>
          <summary>{f.q}</summary>
          <p className="a">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
