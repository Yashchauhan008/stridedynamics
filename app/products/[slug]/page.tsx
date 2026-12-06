import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Reveal from "@/components/Reveal";
import Head from "@/components/Head";
import Faq from "@/components/Faq";
import Cta from "@/components/Cta";
import Status from "@/components/Status";
import VideoFrame from "@/components/VideoFrame";
import { PRODUCTS, productBySlug, MEDIA } from "@/lib/data";
import { pageMeta, SITE_URL } from "@/lib/site";
import JsonLd from "@/components/JsonLd";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const p = productBySlug((await params).slug);
  if (!p) return {};
  return pageMeta(`/products/${p.slug}`, p.name, `${p.name}: ${p.tagline} ${p.summary}`);
}

const BOX = ["module", "Autopilot cable", "Mounting kit", "Quick-start guide"];

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const p = productBySlug((await params).slug);
  if (!p) notFound();
  const shipping = p.status === "Shipping";
  const others = PRODUCTS.filter((o) => o.slug !== p.slug);
  const specs: [string, string | null][] = [["Weight", p.weight], ["Power", p.power], ["Interface", "MAVLink"], ["Camera", p.light], ["Max altitude", p.maxAltitude]];

  const url = `${SITE_URL}/products/${p.slug}`;
  const product = {
    "@type": "Product", "@id": `${url}#product`, name: `Stride ${p.name}`, description: `${p.tagline} ${p.summary}`,
    brand: { "@id": `${SITE_URL}/#org` }, manufacturer: { "@id": `${SITE_URL}/#org` },
    image: `${SITE_URL}/images/module.png`, url, category: "UAV navigation module",
  };
  return (
    <>
      <JsonLd path={`/products/${p.slug}`} name={p.name} description={`${p.tagline} ${p.summary}`} parents={[{ name: "Products", path: "/products" }]} extra={[product]} />
      <section className="phero">
        <div className="wrap prod-hero">
          <Reveal className={`prod-shot ${p.dark ? "dark" : ""}`}>
            {/* TODO: product-specific render / 360° turn */}
            <Image src="/images/module.png" alt={`${p.name} module render`} width={1800} height={1200} priority sizes="(max-width: 900px) 90vw, 50vw" />
            <span className="mono br">STRIDE {p.name.toUpperCase()}</span>
          </Reveal>
          <div>
            <div className="chips"><Status s={p.status} /><span className="chip">{p.light}</span><span className="chip">{p.mode.split("·")[1]?.trim()}</span></div>
            <h1>{p.name}</h1>
            <p className="tag">{p.tagline}</p>
            <p className="lead" style={{ marginTop: 18 }}>{p.summary}</p>
            <div className="btns" style={{ marginTop: 34 }}>
              <Link href={`/contact?type=oem`} className="btn btn-or">{shipping ? "Get a quote" : "Register interest"} <span className="ar">→</span></Link>
              <Link href="/contact?type=oem" className="btn btn-line">Request datasheet <span className="ar">↓</span></Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Key specifications" className="specs-band">
        <div className="wrap specs">
          {specs.map(([l, v]) => (
            <div key={l}><p className="l">{l}</p><p className={`v ${v ? "" : "pending"}`}>{v ?? "On request"}</p></div>
          ))}
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="cols3">
            <Reveal className="card"><p className="k"><b>Best for</b></p><h3>{p.bestFor.split(",")[0]}</h3><p>{p.bestFor}.</p></Reveal>
            <Reveal className="card" delay={100}><p className="k"><b>Works with</b></p><h3>ArduPilot · PX4</h3><p>Talks MAVLink. Shows up as a position source. Same GCS you use today.</p></Reveal>
            <Reveal className="card" delay={200}><p className="k"><b>Airframes</b></p><h3>{p.airframes}</h3><p>Proven across our 20+ integrated airframes. Ask about yours.</p></Reveal>
          </div>
        </div>
      </section>

      <section className="sec dark-sec">
        <div className="wrap">
          <Head title={`Watch ${p.name.replace("VPS ", "")} hold the line.`} note="GNSS switched off mid-flight. The drone keeps flying the mission and lands on its mark." />
          <Reveal><VideoFrame src={shipping ? MEDIA.flightDemo : null} poster={MEDIA.poster} tag={`${p.name.toUpperCase()} · FLIGHT DEMO`} caption={shipping ? "GNSS off. Mission on." : "Test footage after trials"} /></Reveal>
        </div>
      </section>

      <section className="sec">
        <div className="wrap fgrid">
          <Reveal className="box">
            <h2 className="h3" style={{ margin: "18px 0 28px" }}>Everything to fly today.</h2>
            <ul>{BOX.map((b) => <li key={b}>{b === "module" ? `${p.name} module` : b}<span>×1</span></li>)}</ul>
          </Reveal>
          <Reveal>
            <h2 className="h3" style={{ margin: "18px 0 12px" }}>Asked before buying.</h2>
            <Faq items={p.faq} />
          </Reveal>
        </div>
        <div className="wrap" style={{ marginTop: "clamp(calc(64px * var(--z)), 8vw, calc(100px * var(--z)))" }}>
          <div className="cols2">
            {others.map((o) => (
              <Link key={o.slug} href={`/products/${o.slug}`} className="card"><p className="k"><Status s={o.status} /></p><h3 style={{ marginBottom: 0 }}>{o.name} →</h3></Link>
            ))}
            <Link href="/products#compare" className="card ink"><h3 style={{ marginBottom: 0 }}>Compare Mini and Flagship →</h3></Link>
          </div>
        </div>
      </section>

      <Cta title={[<>Want {p.name.replace("VPS ", "")} on</>, <>your drone?</>]} text="Tell us the airframe. We'll tell you if it fits, what it weighs on your build, and when we can ship." button={shipping ? "Get a quote" : "Register interest"} href="/contact?type=oem" />
    </>
  );
}
