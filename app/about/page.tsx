import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Head from "@/components/Head";
import Reveal from "@/components/Reveal";
import Cta from "@/components/Cta";
import Gallery from "@/components/Gallery";
import { FOUNDERS, MILESTONES } from "@/lib/data";

export const metadata: Metadata = {
  title: "About",
  description: "Stride Dynamics is founded by IIT Kanpur aerospace engineers and builds visual positioning systems for drones in Rajkot, Gujarat. Founders, team, milestones and facility.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <>
      <PageHero label="About" title={[<>Made in India.</>, <><em>Proven in the field.</em></>]} lead="Drones were getting cheaper and smarter. Their navigation still hung on a satellite signal anyone could jam. We thought that was the weakest link, so we started fixing it, from the circuit board up." />

      <section className="sec">
        <div className="wrap">
          <Head no="01" label="Founders" title={[<>Two aerospace engineers.</>, <>One stubborn problem.</>]} note="Both from IIT Kanpur Aerospace. Both spent years in UAVs and robotics before starting Stride." />
          <div style={{ display: "grid", gap: 24 }}>
            {FOUNDERS.map((f, i) => (
              <Reveal className="founder" key={f.role}>
                <div className="ph">Founder photo</div>
                <div className="body">
                  <p className="label"><b>0{i + 1}</b>{i === 0 ? "Founder" : "Co-founder"}</p>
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

      <section className="sec alt">
        <div className="wrap">
          <Head no="02" label="Milestones" title="Months, not years." note="What we've done since day one. Status tags are honest: done means done." />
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

      <section className="sec">
        <div className="wrap">
          <Head no="03" label="Facility" title="Where it's made." note="Electronics, assembly and testing. All of it in Rajkot, Gujarat." />
          <Reveal><Gallery /></Reveal>
          <Reveal className="creds">
            <span className="label">Backed by</span>
            <span className="chip">SUSEC, Rajkot</span>
            <span className="chip">IIT Kanpur network</span>
          </Reveal>
        </div>
      </section>

      <Cta title={[<>Come see it</>, <>in Rajkot.</>]} text="Customers, partners and investors are welcome to visit. Tell us when." button="Plan a visit" />
    </>
  );
}
