import Link from "next/link";

/** Orange closing band. One button only (page-by-page notes, section 10). */
export default function Cta({ title, text, button = "Talk to engineering", href = "/contact" }: { title: React.ReactNode; text: string; button?: string; href?: string }) {
  return (
    <section className="cta">
      <div className="wrap">
        <div>
          <p className="label">Talk to us</p>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        <Link href={href} className="btn btn-ink">{button} <span className="ar">→</span></Link>
      </div>
    </section>
  );
}
