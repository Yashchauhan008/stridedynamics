import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/data";
import Status from "@/components/Status";

export default function ProductCard({ p }: { p: Product }) {
  return (
    <article className="pc">
      <div className={`pimg ${p.dark ? "dark" : ""}`}>
        <span className="no">{p.no}</span>
        <Status s={p.status} />
        {/* TODO: replace with each product's own render */}
        <Image src="/images/module.png" alt={`${p.name} module`} width={900} height={600} sizes="(max-width: 980px) 90vw, 30vw" />
      </div>
      <div className="pbody">
        <p className="mode">{p.mode}</p>
        <h3>{p.name}</h3>
        <p className="tl">{p.tagline}</p>
        <div className="kv"><b>Best for</b><span>{p.bestFor}</span></div>
        <div className="kv"><b>Advantage</b><span>{p.edge}</span></div>
        <div className="gap" />
        <Link href={`/products/${p.slug}`} className="btn btn-line sm">{p.status === "Shipping" ? "See specs" : "See progress"} <span className="ar">→</span></Link>
      </div>
    </article>
  );
}
