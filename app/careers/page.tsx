import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import Head from "@/components/Head";
import Reveal from "@/components/Reveal";
import { ROLES } from "@/lib/data";

export const metadata: Metadata = pageMeta("/careers", "Careers", "Join Stride Dynamics in Rajkot: computer vision, embedded, hardware and flight test roles building navigation that keeps drones flying without GNSS.");
const DESC = "Join Stride Dynamics in Rajkot: computer vision, embedded, hardware and flight test roles building navigation that keeps drones flying without GNSS.";

const WHY = [
  { h: "It flies.", p: "What you build goes on a drone and into the field. You'll see it work, or fail, with your own eyes." },
  { h: "Whole stack.", p: "Hardware, embedded, software and flight test, all in one building. You won't be a ticket in a queue." },
  { h: "Made in India.", p: "Defence-grade navigation, built here. Work that matters for the country, not just a roadmap." },
];

const SHOTS = [
  { src: "/images/team/p8.jpg", label: "Bench: module assembly", pos: "55% 50%" },
  { src: "/images/team/p6.jpg", label: "The team in the field", pos: "50% 40%" },
  { src: "/images/team/p7.jpg", label: "Field: hand-launch test", pos: "35% 50%" },
];

export default function Careers() {
  return (
    <>
      <JsonLd path="/careers" name="Careers" description={DESC} type="WebPage" />
      <PageHero title={[<>Build what keeps</>, <><em>drones flying.</em></>]} lead="Small team. Real hardware. Work that leaves the bench and flies, on drones that can't afford to get lost." />

      <section className="sec">
        <div className="wrap cols3">
          {WHY.map((w, i) => (
            <Reveal className="card" key={w.h} delay={i * 100}><div className="k"><span>0{i + 1}</span><b>Why join</b></div><h3>{w.h}</h3><p>{w.p}</p></Reveal>
          ))}
        </div>
      </section>

      <section className="sec alt" id="roles">
        <div className="wrap">
          <Head title="Who we're hiring." note="Don't see your role? Write to us anyway. Good engineers make their own openings." />
          <div style={{ display: "grid", gap: 16 }}>
            {ROLES.map((r) => (
              <Reveal className="role" key={r.title}>
                <div>
                  <div className="chips"><span className="chip">{r.team}</span><span className="chip">Rajkot</span><span className="chip">Full-time</span></div>
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                </div>
                <Link href={`/contact?role=${encodeURIComponent(r.title)}`} className="btn btn-ink sm">Apply <span className="ar">→</span></Link>
              </Reveal>
            ))}
            <Reveal className="role" >
              <div><h3 style={{ marginTop: 0 }}>Open application</h3><p>Tell us what you&apos;d build here.</p></div>
              <Link href="/contact?type=job" className="btn btn-line sm">Write to us <span className="ar">→</span></Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <Head title={[<>Bench in the morning.</>, <>Field by evening.</>]} />
          <Reveal className="gallery">
            {SHOTS.map((p) => (
              <figure className="gph still" key={p.src}>
                <Image src={p.src} alt={p.label} fill sizes="(max-width: 760px) 50vw, 33vw" style={{ objectFit: "cover", objectPosition: p.pos }} />
                <span>{p.label}</span>
              </figure>
            ))}
          </Reveal>
        </div>
      </section>
    </>
  );
}
