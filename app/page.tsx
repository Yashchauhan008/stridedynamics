import Link from "next/link";
import Head from "@/components/Head";
import Faq from "@/components/Faq";
import Cta from "@/components/Cta";
import SplitHead from "@/components/motion/SplitHead";
import Count from "@/components/motion/Count";
import Hero3D from "@/components/home/Hero3D";
import ThreatScene from "@/components/home/ThreatScene";
import ModuleScene from "@/components/home/ModuleScene";
import { HeroSlot, MountSlot } from "@/components/preview/Slots";
import PreviewPanel from "@/components/preview/PreviewPanel";
import Lineup from "@/components/home/Lineup";
import FlightPause from "@/components/home/FlightPause";
import Replay from "@/components/home/Replay";
import BuiltFor from "@/components/home/BuiltFor";
import GroundUp from "@/components/home/GroundUp";
import { NUMBERS, AIRFRAMES, PRODUCTS, HOME_FAQ, MEDIA } from "@/lib/data";
import { SITE, SITE_URL } from "@/lib/site";

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: SITE.legalName,
      alternateName: SITE.name,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.png`,
      email: SITE.email,
      address: { "@type": "PostalAddress", addressLocality: "Rajkot", addressRegion: "Gujarat", addressCountry: "IN" },
      sameAs: [SITE.linkedin],
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: SITE.name, description: SITE.description, inLanguage: "en", publisher: { "@id": `${SITE_URL}/#org` } },
    ...PRODUCTS.map((p) => ({
      "@type": "Product",
      name: `Stride ${p.name}`,
      description: p.summary,
      brand: { "@id": `${SITE_URL}/#org` },
      image: `${SITE_URL}/images/module.png`,
      url: `${SITE_URL}/products/${p.slug}`,
      category: "UAV navigation module",
    })),
    {
      "@type": "FAQPage",
      mainEntity: HOME_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
};

const MARQUEE = ["Quadcopter", "Hexacopter", "Octocopter", "Fixed-wing", "Hybrid VTOL", "FPV", "ArduPilot", "PX4", "MAVLink", "NMEA"];
const TERMINAL = ["> vps.boot ........................ OK", "> cameras ......................... OK", "> features locked ................. OK", "> position fix .................... VISION", "> mavlink → flight controller ..... STREAMING"];
const BUILD = ["Design", "Machine", "Assemble", "Flash", "Flight-test"];

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />

      {/* 1 · HOOK — light theme: studio-rendered VTOL with the VPS module scanning the ground, fading to paper behind the headline. */}
      <HeroSlot>
      <section className="hero">
        <Hero3D />
        <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="hero-kick mono reveal">Visual positioning for drones</p>
          <SplitHead as="h1" className="h1 hero-h" lines={["Lose GNSS.", <em key="e">Not the mission.</em>]} delay={150} />
          <p className="lead reveal" style={{ transitionDelay: "450ms" }}>Stride VPS gives drones their position from cameras, not satellites. Jammed, spoofed or no signal, they keep navigating.</p>
          <div className="btns reveal" style={{ transitionDelay: "600ms" }}>
            <a href="#proof" className="btn btn-or">See it fly <span className="ar">↓</span></a>
            <Link href="/contact" className="btn btn-line">Talk to engineering <span className="ar">→</span></Link>
          </div>
        </div>
        </div>
        <div className="hero-meta wrap mono reveal" style={{ transitionDelay: "750ms" }}><span>Made in India</span><span>ArduPilot · PX4</span><span>Hardware · Embedded · Software</span><span className="scroll">Scroll <b /></span></div>
      </section>
      </HeroSlot>

      {/* 2 · NUMBERS — Kokasa stat grid with count-up, Arkin big condensed marquee */}
      <section className="numbers" aria-label="Stride in numbers">
        <div className="wrap ngrid">
          {NUMBERS.map((n, i) => (
            <div className="n reveal" key={n.label} style={{ transitionDelay: `${i * 90}ms` }}>
              <div className="v"><Count value={n.value} />{n.plus && <sup>+</sup>}</div>
              <div className="l mono">{n.label}</div>
            </div>
          ))}
        </div>
        <div className="marq" aria-label={`Flies on: ${AIRFRAMES.join(", ")}`}>
          <div className="marq-t" aria-hidden="true">
            {[0, 1].map((k) => <span key={k}>{MARQUEE.map((a) => <b key={a}>{a}<i>+</i></b>)}</span>)}
          </div>
        </div>
      </section>

      {/* 3 · THE PROBLEM — big title, then Delian mission-profile maps for Jammed and Spoofed. */}
      <section className="problem" id="problem">
        <div className="wrap prob-head">
          <Head kicker="Jamming & spoofing" title={["Why drones", "get lost."]} note="Most drones fly on GNSS (GPS). It's faint, easy to drown out and easy to fake. Near a border, a conflict zone or a busy city, every drone will face it." />
        </div>
        <div className="wrap threats">
          <article className="threat" data-p="draw">
            <div className="t-copy">
              <SplitHead as="h3" className="t-h" lines={["Jammed."]} />
              <p className="reveal">Noise drowns out the satellite signal. The drone loses its position, and often the pilot&apos;s link with it.</p>
              <ul className="reveal"><li>Navigation fails</li><li>Communication fails</li><li>Crash or emergency landing</li></ul>
            </div>
            <div className="t-map ts-wrap"><ThreatScene mode="jam" /></div>
          </article>
          <article className="threat flip" data-p="draw">
            <div className="t-copy">
              <SplitHead as="h3" className="t-h" lines={["Spoofed."]} />
              <p className="reveal">A fake signal tells the drone it&apos;s somewhere else. It believes it, and flies confidently to the wrong place.</p>
              <ul className="reveal"><li>Position looks healthy</li><li>Drone drifts off the route</li><li>Mission lost without a warning</li></ul>
            </div>
            <div className="t-map ts-wrap"><ThreatScene mode="spoof" /></div>
          </article>
          <div className="blind reveal">
            <p>It&apos;s like walking blindfolded. <span>Without a backup, the autopilot is only guessing.</span></p>
            <Link href="/technology" className="tlink">How the threats work <span>→</span></Link>
          </div>
        </div>
      </section>

      {/* 4 · THE SOLUTION — Beijan pipeline: VPS → FC with live packets and a boot log */}
      <section className="sec solution" id="solution">
        <div className="wrap">
          <Head title={["Navigate", <em key="e">by sight.</em>]} note="Satellites can be jammed. The ground under your drone can't. VPS reads it and hands the position to the autopilot you already fly." />
          <div className="pipe reveal">
            <div className="node star"><small className="mono">On your drone</small><b>Stride VPS</b><span>Cameras + compute + sensors</span></div>
            <div className="wire"><span className="mono">MAVLink · NMEA</span><i /><i /><i /></div>
            <div className="node"><small className="mono">Flight controller</small><b>ArduPilot / PX4</b><span>Unchanged. Same GCS.</span></div>
            <pre className="term mono" data-in aria-label="Module boot log">{TERMINAL.map((l, i) => <span key={l} style={{ animationDelay: `${0.4 + i * 0.45}s` }}>{l}</span>)}</pre>
          </div>
        </div>
      </section>
      <MountSlot><ModuleScene /></MountSlot>
      <Lineup products={PRODUCTS} />
      <FlightPause />

      {/* 5 · PROOF — Delian dashboard: camera, map, telemetry, one playhead. Steps highlight in sync. */}
      <section className="sec proof" id="proof">
        <div className="wrap">
          {/* landing spot for the airframe that flies down from the "One box" scene (ModuleScene) */}
          <div id="fly-pad" className="fly-pad" aria-hidden="true" />
          <Head kicker="GNSS-denied flight test" title={["We cut the GNSS.", "Watch what happens."]} note="Satellite positioning is switched off mid-mission. The drone keeps flying its route and lands on its mark." />
          <div className="reveal"><Replay video={MEDIA.flightDemo} poster={MEDIA.poster} /></div>
          <ol className="explain" data-in>
            <li><p className="t mono">GNSS on</p><p>The drone flies its mission on satellites, like any other day.</p></li>
            <li><p className="t mono">GNSS cut</p><p>We switch satellite positioning off mid-flight. On a normal drone, drift starts here.</p></li>
            <li><p className="t mono">VPS holds</p><p>Stride VPS keeps feeding position. The drone finishes the route and lands on its mark.</p></li>
          </ol>
        </div>
      </section>

      {/* 6 · BUILT FOR — Theseus tabbed panel */}
      <section className="sec" id="built-for">
        <div className="wrap">
          <Head kicker="OEMs · Defence · Operators" title="Who flies with Stride." />
          <BuiltFor />
        </div>
      </section>

      {/* 7 · OUR DEVELOPMENTS — Sarus line, Vector expanding panels, Centurion process strip */}
      <section className="sec white" id="ground-up">
        <div className="wrap">
          <Head kicker="Designed & built in Rajkot" title={["Every part.", "Every line of code.", <em key="e">Made in India.</em>]} note="We design the enclosure, the boards and the software ourselves. Full control over the product, and over how fast it scales." />
          <GroundUp />
          <div className="proc reveal" aria-label="How we build">
            {BUILD.map((b, i) => <span key={b} style={{ ["--i" as string]: i }}>{b}</span>)}
          </div>
          <div className="creds reveal">
            <span className="chip">IIT Kanpur Aerospace founders</span>
            <span className="chip">Incubated at SUSEC, Rajkot</span>
            <span className="chip">Made in India</span>
            <span className="chip">1,000+ flight hours</span>
          </div>
        </div>
      </section>

      {/* 8 · FAQ — Arkin numbered accordion with ghost number */}
      <section className="sec" id="faq">
        <div className="wrap fgrid">
          <div className="side">
            <p className="kicker">FAQ</p>
            <SplitHead lines={["Straight", "answers."]} />
            <p className="reveal">The questions OEMs and field teams ask us first.</p>
            <Link href="/contact" className="tlink reveal">Ask an engineer <span>→</span></Link>
          </div>
          <div className="reveal"><Faq items={HOME_FAQ} /></div>
        </div>
      </section>

      {/* 9 · TALK TO US — Centurion scale, one button */}
      <Cta title={["Want the deep dive?", <em key="e">Ask the people who built it.</em>]} text="Our engineers will walk you through the flight logs, on a call or in person in Rajkot." />
      <PreviewPanel />
    </>
  );
}
