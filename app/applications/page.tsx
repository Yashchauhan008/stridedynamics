import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Head from "@/components/Head";
import Reveal from "@/components/Reveal";
import Cta from "@/components/Cta";

export const metadata: Metadata = {
  title: "Applications",
  description: "Where Stride VPS is used: GNSS jamming at borders and conflict zones, GPS spoofing near sensitive sites, and no-signal flights indoors, in mines and under canopy.",
  alternates: { canonical: "/applications" },
};

const APPS = [
  { k: "Jamming", h: "Jammed.", f: "brightness(1.05) saturate(.6) sepia(.25)", prob: "Jammers blank out GNSS across the area. Without a backup, the drone starts guessing and drifts away.", fix: "VPS gets position from the ground below, so the mission carries on through the jamming.", where: "Borders · conflict zones · EW environments" },
  { k: "Spoofing", h: "Spoofed.", f: "brightness(1.1) grayscale(.5)", prob: "A fake signal pulls the drone off course, and the drone believes every bit of it.", fix: "VPS gives an independent position that doesn't come from any signal, so there's nothing to fake.", where: "Sensitive sites · contested airspace" },
  { k: "No signal", h: "No signal.", f: "brightness(.85) saturate(.9) contrast(1.2)", prob: "Indoors, underground, in narrow valleys or under thick canopy, satellites simply can't reach.", fix: "The camera works where the sky doesn't. Inspection, mapping and search keep going.", where: "Indoors · mines · warehouses · urban canyons · forest" },
];

export default function Applications() {
  return (
    <>
      <PageHero label="Applications" title={<>Wherever GNSS<br /><em>can&apos;t be trusted.</em></>} lead="Three situations, one answer. If your drone flies where the signal is jammed, faked or simply missing, this page is for you." />

      <section className="sec">
        <div className="wrap cols3">
          {APPS.map((a, i) => (
            <Reveal key={a.k} className="card" delay={i * 100}>
              <div className="frame" style={{ aspectRatio: "4 / 3", margin: "calc(-1 * clamp(26px, 3vw, 38px)) calc(-1 * clamp(26px, 3vw, 38px)) 0", border: "none", borderBottom: "1px solid var(--line)" }}>
                <div style={{ position: "absolute", inset: 0, background: "url(/images/terrain.png) center bottom/cover", filter: a.f, backgroundPosition: `${30 + i * 25}% 100%` }} />
                <span className="lab">0{i + 1} · {a.k.toUpperCase()}</span>
              </div>
              <h3>{a.h}</h3>
              <p className="label" style={{ fontSize: 11, marginTop: 10, color: "var(--red)" }}>The problem</p>
              <p style={{ marginTop: 6 }}>{a.prob}</p>
              <p className="label" style={{ fontSize: 11, marginTop: 20, color: "var(--or-ink)" }}>With Stride</p>
              <p style={{ marginTop: 6, color: "var(--ink2)" }}>{a.fix}</p>
              <p className="where">{a.where}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="sec alt">
        <div className="wrap">
          <Head label="Case studies" title="Real flights. Real numbers." note="We only publish what our customers have cleared in writing. Case studies appear here as approvals land." />
          <Reveal className="card" >
            <div className="k"><span>Case study format</span><b>Cleared cases only</b></div>
            <div className="cols3" style={{ marginTop: 26 }}>
              <div><p className="label" style={{ fontSize: 11 }}>Customer type</p><p style={{ marginTop: 8 }}>OEM, defence user or operator. Named only with permission.</p></div>
              <div><p className="label" style={{ fontSize: 11 }}>Problem</p><p style={{ marginTop: 8 }}>The GNSS threat they faced, in one line.</p></div>
              <div><p className="label" style={{ fontSize: 11 }}>Result</p><p style={{ marginTop: 8 }}>Measured from the flight log, in numbers.</p></div>
            </div>
          </Reveal>
        </div>
      </section>

      <Cta title={<>Flying somewhere<br />GNSS can&apos;t reach?</>} text="Tell us the mission. We'll tell you honestly whether VPS fits it." />
    </>
  );
}
