import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import PageHero from "@/components/PageHero";
import Head from "@/components/Head";
import Reveal from "@/components/Reveal";
import Cta from "@/components/Cta";
import Gallery from "@/components/Gallery";
import GroundUp from "@/components/home/GroundUp";
import { FOUNDERS, MILESTONES } from "@/lib/data";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMeta("/about", "About", "Stride Dynamics builds visual positioning systems for drones in Rajkot, Gujarat. Founded by IIT Kanpur aerospace engineers, with mechanical, electrical and software developed in-house.");
const DESC = "Stride Dynamics builds visual positioning systems for drones in Rajkot, Gujarat. Founded by IIT Kanpur aerospace engineers, with mechanical, electrical and software developed in-house.";

const FACTS = [
  ["Company", SITE.legalName],
  ["Based in", "Rajkot, Gujarat, India"],
  ["Incubated at", "SUSEC, Rajkot"],
  ["What we make", "Visual positioning systems (VPS) for drones"],
];

/** Order agreed in the 2 Dec 2026 meeting: company → founders → key developments. */
export default function About() {
  return (
    <>
      <JsonLd path="/about" name="About" description={DESC} type="AboutPage" />
      <PageHero title={[<>Made in India.</>, <><em>Proven in the field.</em></>]} lead="Drones were getting cheaper and smarter. Their navigation still hung on a satellite signal anyone could jam. We thought that was the weakest link, so we started fixing it, from the circuit board up." />

      {/* 1 · Company */}
      <section className="sec">
        <div className="wrap">
          <Head title="Who we are." note="Stride Dynamics designs and builds navigation that keeps drones flying when GNSS (GPS) is jammed, spoofed or simply not there. We ship two products, VPS Mini and VPS Flagship, to drone makers, defence users and operators." />
          <Reveal className="facts">
            {FACTS.map(([k, v]) => (
              <div key={k}><span>{k}</span><b>{v}</b></div>
            ))}
          </Reveal>
          <Reveal className="timeline">
            {MILESTONES.map((m, i) => {
              const now = "now" in m && m.now;
              const next = m.status === "Up next";
              return (
                <div key={i}>
                  <span className={`dot ${now ? "now" : ""} ${next ? "next" : ""}`} />
                  {now && <span className="nowtag">NOW</span>}
                  <p className="y">{m.year}</p>
                  <b>{m.title}</b>
                  <span className={`status ${m.status === "Done" ? "ship" : m.status === "In progress" ? "test" : "dev"}`}>{m.status}</span>
                </div>
              );
            })}
          </Reveal>
        </div>
      </section>

      {/* 2 · Founders */}
      <section className="sec alt">
        <div className="wrap">
          <Head title={[<>Two aerospace engineers.</>, <>One stubborn problem.</>]} note="Both from IIT Kanpur Aerospace. Both spent years in UAVs and robotics before starting Stride." />
          <div style={{ display: "grid", gap: 24 }}>
            {FOUNDERS.map((f) => (
              <Reveal className="founder" key={f.role}>
                <div className="ph">Founder photo</div>
                <div className="body">
                  <p className="name">{f.name ?? f.role}</p>
                  {f.name && <p className="role">{f.role}</p>}
                  <ul>{f.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                  {f.linkedin && <a href={f.linkedin} className="tlink" target="_blank" rel="noopener noreferrer">LinkedIn →</a>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3 · Key developments (DG-CD deck, slide "05 Key Developments") */}
      <section className="sec white">
        <div className="wrap">
          <Head title={[<>Full-stack.</>, <><em>All in-house.</em></>]} note="Mechanical, electrical and software are all developed by our team. Each layer is our own IP, which means full control over the product and how fast it improves." />
          <GroundUp />
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <Head title="Where it's made." note="Electronics, assembly and testing. All of it in Rajkot, Gujarat." />
          <Reveal><Gallery /></Reveal>
        </div>
      </section>

      <Cta title={[<>Come see it</>, <>in Rajkot.</>]} text="Customers and partners are welcome to visit. Tell us when." button="Plan a visit" />
    </>
  );
}
