import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Head from "@/components/Head";
import Reveal from "@/components/Reveal";
import Cta from "@/components/Cta";
import Status from "@/components/Status";
import { DriftMap, ErrorChart, TrackArt } from "@/components/Art";
import { PRODUCTS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Technology",
  description: "How GNSS fails (jamming, spoofing, no signal) and how Stride's visual positioning system keeps drones navigating with cameras instead of satellites.",
  alternates: { canonical: "/technology" },
};

const THREATS = [
  { k: "Jamming", h: "Drowned out.", p: "Noise on the GNSS band. The receiver hears nothing, and the drone loses its position.", where: "Borders · conflict zones · near EW systems" },
  { k: "Spoofing", h: "Lied to.", p: "A fake signal. The drone thinks it knows where it is and flies confidently to the wrong place.", where: "Sensitive sites · contested airspace" },
  { k: "No signal", h: "Never there.", p: "Satellites simply can't reach. No attacker needed, just a roof, a valley or tree cover.", where: "Indoors · mines · urban canyons · under canopy" },
];

const STEPS = [
  { k: "Camera", h: "Sees the ground", p: "Downward cameras capture the terrain below, frame after frame." },
  { k: "Feature tracking", h: "Locks onto landmarks", p: "Corners, edges and textures, tracked with the IMU to predict motion." },
  { k: "Position", h: "Works out where it is", p: "Position and velocity, solved on board in real time." },
  { k: "Map matching", h: "Corrects the drift", p: "Landmarks are matched with a preloaded satellite map to keep error bounded." },
  { k: "Autopilot", h: "Feeds the flight controller", p: "Over MAVLink to ArduPilot or PX4. The mission keeps running." },
];

export default function Technology() {
  return (
    <>
      <PageHero label="Technology" title={<>Easy to jam.<br /><em>Impossible to hide.</em></>} lead="GNSS (GPS) signals are faint by the time they reach your drone, so they're easy to drown out or fake. The ground under your drone can't be jammed, spoofed or switched off. So that's what we navigate on.">
        <nav className="crumbs" aria-label="On this page">
          <a href="#threats">01 The threats</a><a href="#what-happens">02 What happens</a><a href="#how">03 How VPS works</a><a href="#day-night">04 Day vs night</a><a href="#products">05 The products</a>
        </nav>
      </PageHero>

      <section className="sec" id="threats">
        <div className="wrap">
          <Head no="01" label="The threats" title="Three ways GNSS fails." note="Only one of them needs an enemy. The other two just need a fake signal or a roof." />
          <div className="cols3">
            {THREATS.map((t, i) => (
              <Reveal className="card" key={t.k} delay={i * 100}>
                <div className="k"><span>0{i + 1}</span><b>{t.k}</b></div>
                <h3>{t.h}</h3><p>{t.p}</p>
                <p className="where">Seen at ▸ {t.where}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="sec alt" id="what-happens">
        <div className="wrap">
          <Head no="02" label="What happens" title={<>Jammed. Drift. <em>Locked.</em></>} note="The same flight, twice. Once on the IMU alone after GNSS drops, once with Stride VPS on board." />
          <div className="cols2">
            <Reveal className="frame" ><span className="lab">FLIGHT PATH · TOP VIEW</span><span className="lab r">ILLUSTRATION</span><div style={{ padding: "40px 10px 10px" }}><DriftMap /></div></Reveal>
            <Reveal className="frame" delay={100}><span className="lab">POSITION ERROR OVER TIME</span><span className="lab r">ILLUSTRATION</span><div style={{ padding: "40px 10px 10px" }}><ErrorChart /></div></Reveal>
          </div>
          <Reveal className="trio">
            <div><p className="t" style={{ color: "var(--red)" }}>JAMMED</p><p>GNSS drops. The autopilot loses its main position source.</p></div>
            <div><p className="t" style={{ color: "var(--mut)" }}>DRIFT</p><p>An IMU only measures change. Every small error adds up, and the drone wanders off.</p></div>
            <div style={{ background: "var(--or-soft)" }}><p className="t" style={{ color: "var(--or-ink)" }}>LOCKED</p><p>VPS reads the ground and keeps the autopilot on the true path.</p></div>
          </Reveal>
        </div>
      </section>

      <section className="sec" id="how">
        <div className="wrap">
          <Head no="03" label="How VPS works" title="Look down. Track. Solve. Fly." note="Everything runs on the module. No internet, no ground link, no satellite. Nothing for anyone to jam." />
          <div className="split" style={{ alignItems: "start" }}>
            <Reveal className="frame" ><span className="lab">FEATURE TRACKING</span><div style={{ aspectRatio: "800 / 460" }}><TrackArt /></div></Reveal>
            <Reveal className="steps-list">
              {STEPS.map((s, i) => (
                <div key={s.k}><span className="n">0{i + 1}</span><div><p className="label" style={{ fontSize: 11 }}>{s.k}</p><h4>{s.h}</h4><p>{s.p}</p></div></div>
              ))}
            </Reveal>
          </div>
          <Reveal className="aio" >
            <div><b>Cameras</b><p>Downward-facing, daylight or thermal.</p></div>
            <div><b>Edge computer</b><p>Runs the whole navigation stack on board.</p></div>
            <div><b>Precision IMU + barometer</b><p>Predicts motion between frames, holds altitude.</p></div>
            <div><b>MAVLink / NMEA out</b><p>Speaks the language your autopilot already knows.</p></div>
          </Reveal>
        </div>
      </section>

      <section className="sec alt" id="day-night">
        <div className="wrap">
          <Head no="04" label="Day vs night" title="Same ground. Different eyes." note="Daylight cameras need light and texture. Thermal reads heat, so the ground stays visible after dark." />
          <div className="cols2">
            <Reveal>
              <div className="frame" style={{ aspectRatio: "4 / 3", background: "url(/images/terrain.png) center bottom/cover" }}><span className="lab">EO · DAYLIGHT CAMERA</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, marginTop: 20 }}>
                <div><b style={{ fontSize: 21 }}>VPS Mini · VPS Flagship</b><p style={{ color: "var(--mut)" }}>Daylight operations</p></div><Status s="Shipping" />
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="frame" style={{ aspectRatio: "4 / 3" }}><div style={{ position: "absolute", inset: 0, background: "url(/images/terrain.png) center bottom/cover", filter: "grayscale(1) invert(1) contrast(1.4) sepia(.6) hue-rotate(-25deg)" }} /><span className="lab">LWIR · THERMAL CAMERA</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, marginTop: 20 }}>
                <div><b style={{ fontSize: 21 }}>VPS Thermal</b><p style={{ color: "var(--mut)" }}>Day and night operations</p></div><Status s="In testing" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="sec" id="products">
        <div className="wrap">
          <Head no="05" label="The products" title={<>Three questions.<br />Three answers.</>} note="Every product exists because a customer asked us one of these." />
          <div className="cols3">
            {PRODUCTS.map((p, i) => (
              <Reveal className={`card ${p.dark ? "ink" : ""}`} key={p.slug} delay={i * 100}>
                <div className="k"><b>{p.name}</b><span>{p.status}</span></div>
                <h3>“{p.question}”</h3>
                <p>{p.personality}</p>
                <div className="gap" />
                <Link href={`/products/${p.slug}`} className="tlink">See {p.name} <span>→</span></Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Cta title={<>Want the deep dive?<br />Ask the people who built it.</>} text="Our engineers will walk you through the flight logs, on a call or in person in Rajkot." />
    </>
  );
}
