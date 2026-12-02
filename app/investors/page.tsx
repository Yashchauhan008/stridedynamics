import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Head from "@/components/Head";
import Reveal from "@/components/Reveal";
import { NUMBERS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Investor relations",
  description: "Stride Dynamics traction, IP and investor contact.",
  alternates: { canonical: "/investors" },
};

export default function Investors() {
  return (
    <>
      <PageHero label="Investor relations" title={[<>Navigation that</>, <><em>can&apos;t be jammed.</em></>]} lead="GNSS jamming and spoofing are now routine wherever drones fly near conflict. Stride builds the backup every autonomous drone will need, designed and made in India.">
        <div className="btns"><Link href="/contact?type=investor" className="btn btn-or">Contact the founders <span className="ar">→</span></Link></div>
      </PageHero>
      <section className="numbers" aria-label="Traction">
        <div className="wrap ngrid">
          {NUMBERS.map((n) => <div className="n" key={n.label}><div className="v">{n.value}{n.plus && <sup>+</sup>}</div><div className="l">{n.label}</div></div>)}
        </div>
      </section>
      <section className="sec">
        <div className="wrap cols3">
          <Reveal className="card"><div className="k"><b>Team</b></div><h3>IIT Kanpur Aerospace founders</h3><p>Years in UAVs and robotics before Stride. See the <Link className="tlink" href="/about">About page</Link>.</p></Reveal>
          <Reveal className="card" delay={100}><div className="k"><b>Support</b></div><h3>Incubated at SUSEC, Rajkot</h3><p>Grant and programme details shared on request.</p></Reveal>
          <Reveal className="card" delay={200} ><div className="k"><b>Product</b></div><h3>Two products shipping, one in testing</h3><p>VPS Mini and Flagship ship today. VPS Thermal is in testing.</p></Reveal>
        </div>
      </section>
      <section className="sec alt" id="ip">
        <div className="wrap">
          <Head label="Patents & IP" title="Our stack, our IP." note="Hardware, embedded firmware and navigation software are developed in-house. Patent filings are shared with investors and partners on request." />
        </div>
      </section>
    </>
  );
}
