import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Head from "@/components/Head";
import Reveal from "@/components/Reveal";
import ProductCard from "@/components/ProductCard";
import Status from "@/components/Status";
import { PRODUCTS, type Product } from "@/lib/data";

export const metadata: Metadata = pageMeta("/products", "Products", "VPS Mini and VPS Flagship: visual positioning modules for drones in GNSS-denied environments. Compare both.");
const DESC = "VPS Mini and VPS Flagship: visual positioning modules for drones in GNSS-denied environments. Compare both.";

const ROWS: [string, (p: Product) => string | null][] = [
  ["Answers", (p) => p.question],
  ["Light", (p) => p.light],
  ["Camera", (p) => p.camera],
  ["Best for", (p) => p.bestFor],
  ["Range / altitude", (p) => p.range],
  ["Weight", (p) => p.weight],
  ["Power", (p) => p.power],
  ["Interface", () => "MAVLink · NMEA"],
  ["Autopilot", () => "ArduPilot · PX4"],
  ["Airframes", (p) => p.airframes],
  ["Made in", () => "India"],
];

export default function Products() {
  return (
    <>
      <JsonLd path="/products" name="Products" description={DESC} type="CollectionPage" />
      <PageHero title={[<>Two products.</>, <><em>One stack.</em></>]} lead="Same navigation core in both. What changes is the size, the range and the altitude it's built for." />

      <section className="sec">
        <div className="wrap">
          <div className="lineup">
            {PRODUCTS.map((p, i) => <Reveal key={p.slug} delay={i * 100} className="lineup-item"><ProductCard p={p} /></Reveal>)}
          </div>
        </div>
      </section>

      <section className="sec alt" id="compare">
        <div className="wrap">
          <Head title="Mini or Flagship?" note="Specs we haven't published yet are marked “On request”. Ask and we'll send the datasheet." />
          <Reveal className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ background: "var(--card)" }} />
                  {PRODUCTS.map((p) => (
                    <td key={p.slug}>
                      <div style={{ background: p.dark ? "#11161d" : "var(--paper)", display: "inline-block", padding: 8, marginBottom: 12 }}>
                        <Image src="/images/module.png" alt="" width={120} height={80} />
                      </div>
                      <p className="pn">{p.name}</p>
                      <Status s={p.status} />
                    </td>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([label, get]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {PRODUCTS.map((p) => { const v = get(p); return <td key={p.slug} className={v ? "" : "pending"}>{v ?? "On request"}</td>; })}
                  </tr>
                ))}
                <tr>
                  <th scope="row" />
                  {PRODUCTS.map((p) => (
                    <td key={p.slug}><Link href={`/products/${p.slug}`} className="btn btn-line sm">{p.status === "Shipping" ? "See specs" : "Register interest"} <span className="ar">→</span></Link></td>
                  ))}
                </tr>
              </tbody>
            </table>
          </Reveal>
          <Reveal className="made" >
            <div><b>Still not sure? Tell us your drone.</b><span>Airframe, weight, autopilot, mission. Four answers, one recommendation.</span></div>
            <Link href="/contact?type=oem" className="btn btn-or">Which one fits me? <span className="ar">→</span></Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
