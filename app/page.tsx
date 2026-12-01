import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import Head from "@/components/Head";
import Faq from "@/components/Faq";
import Cta from "@/components/Cta";
import ProductCard from "@/components/ProductCard";
import VideoFrame from "@/components/VideoFrame";
import { HeroHud, JamArt, SpoofArt, PcbArt, MatchArt, Icons } from "@/components/Art";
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

const BUILT_FOR = [
  { icon: Icons.oem, h: "Drone OEMs", q: "“Will it fit my drone?”", li: ["Works with ArduPilot and PX4", "Low weight, low power draw", "Our engineers help you integrate"], cta: "Integrate it", href: "/integration" },
  { icon: Icons.shield, h: "Defence & Security", q: "“Does it hold up in the field?”", li: ["Keeps navigating through jamming and spoofing", "Made in India, end to end", "Field-tested with Indian users"], cta: "Request a briefing", href: "/contact?type=defence" },
  { icon: Icons.target, h: "Operators", q: "“Will my team need retraining?”", li: ["Same GCS, same workflow", "Indoors, mines, under canopy", "Plug in and fly"], cta: "See applications", href: "/applications" },
];

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />

      {/* 1 · HOOK — looping flight video + crosshair, one-line headline, one-line subline */}
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          {MEDIA.heroVideo ? (
            <video src={MEDIA.heroVideo} poster={MEDIA.poster} autoPlay muted loop playsInline />
          ) : (
            <div className="still" />
          )}
        </div>
        <div className="hero-shade" />
        <HeroHud />
        <div className="wrap hero-copy">
          <h1>Lose GNSS.<br /><em>Not the mission.</em></h1>
          <p className="lead">Stride VPS gives drones their position from cameras, not satellites. <b>Jammed, spoofed or no signal, they keep navigating.</b></p>
          <div className="btns">
            <a href="#proof" className="btn btn-or">See it fly <span className="ar">↓</span></a>
            <Link href="/contact" className="btn btn-line">Talk to engineering <span className="ar">→</span></Link>
          </div>
          <div className="hero-meta"><span><i />Made in India</span><span>ArduPilot · PX4</span><span>Hardware · Embedded · Software</span></div>
        </div>
      </section>

      {/* 2 · NUMBERS + airframe ticker */}
      <section className="numbers" aria-label="Stride in numbers">
        <div className="wrap ngrid">
          {NUMBERS.map((n) => (
            <div className="n" key={n.label}>
              <div className="v">{n.value}{n.plus && <sup>+</sup>}</div>
              <div className="l">{n.label}</div>
            </div>
          ))}
        </div>
        <div className="ticker" aria-label={`Flies on: ${AIRFRAMES.join(", ")}`}>
          <div className="lab">FLIES ON</div>
          <div className="track" aria-hidden="true">
            {[0, 1].map((k) => <ul key={k}>{AIRFRAMES.map((a) => <li key={a}>{a}</li>)}</ul>)}
          </div>
        </div>
      </section>

      {/* 4 · THE PROBLEM — jammed and spoofed, one explainer each */}
      <section className="sec problem" id="problem">
        <div className="wrap">
          <Head no="01" label="The problem" title={<>Why drones<br />get lost.</>} note="Most drones fly on GNSS (GPS). It's faint, easy to drown out and easy to fake. Near a border, a conflict zone or a busy city, every drone will face it." />
          <div className="threats">
            <Reveal className="threat">
              <div className="art"><JamArt /></div>
              <div className="body">
                <div className="k"><span>01</span><b>JAMMING</b></div>
                <h3 className="h3">Jammed.</h3>
                <p>Noise drowns out the satellite signal. The drone loses its position, and often the pilot&apos;s link with it.</p>
                <ul><li>Navigation fails</li><li>Communication fails</li><li>Crash or emergency landing</li></ul>
              </div>
            </Reveal>
            <Reveal className="threat" delay={120}>
              <div className="art"><SpoofArt /></div>
              <div className="body">
                <div className="k"><span>02</span><b>SPOOFING</b></div>
                <h3 className="h3">Spoofed.</h3>
                <p>A fake signal tells the drone it&apos;s somewhere else. It believes it, and flies confidently to the wrong place.</p>
                <ul><li>Position looks healthy</li><li>Drone drifts off the route</li><li>Mission lost without a warning</li></ul>
              </div>
            </Reveal>
          </div>
          <Reveal className="blind">
            <p>It&apos;s like walking blindfolded. <span>Without a backup, the autopilot is only guessing.</span></p>
            <Link href="/technology" className="btn btn-ghost sm">How the threats work <span className="ar">→</span></Link>
          </Reveal>
        </div>
      </section>

      {/* 5 + 6 · THE SOLUTION — VPS → FC, all-in-one module, three lineups */}
      <section className="sec alt" id="solution">
        <div className="wrap">
          <Head no="02" label="The solution" title={<>Navigate <em>by sight.</em></>} note="Satellites can be jammed. The ground under your drone can't. VPS reads it and hands the position to the autopilot you already fly." />
          <Reveal className="flow" >
            <div className="node star"><small>On your drone</small><b>Stride VPS</b><span>Cameras + compute + sensors</span></div>
            <div className="wire"><i /><span>MAVLink · NMEA</span></div>
            <div className="node"><small>Flight controller</small><b>ArduPilot / PX4</b><span>Unchanged. Same GCS.</span></div>
          </Reveal>
          <Reveal className="aio">
            <div><b>All-in-one</b><p>Cameras, edge computer, precision IMU and barometer in one module.</p></div>
            <div><b>Plug and play</b><p>Wire it to the flight controller, set a few params, fly.</p></div>
            <div><b>On board</b><p>Every calculation runs on the module. Nothing to jam.</p></div>
            <div><b>Backs up GNSS</b><p>Takes over the moment satellites go quiet or lie.</p></div>
          </Reveal>

          <div style={{ marginTop: "clamp(72px, 9vw, 120px)" }}>
            <Reveal><p className="label" style={{ marginBottom: 22 }}><b>03</b>The lineup</p></Reveal>
            <div className="lineup">
              {PRODUCTS.map((p, i) => <Reveal key={p.slug} delay={i * 100} className="lineup-item"><ProductCard p={p} /></Reveal>)}
            </div>
          </div>
        </div>
      </section>

      {/* 7 · PROOF — flight test video, data embedded in the video itself */}
      <section className="sec dark-sec" id="proof">
        <div className="wrap">
          <Head no="04" label="Proof" title={<>We cut the GNSS.<br />Watch what happens.</>} note="One real flight, unedited. Satellite positioning is switched off mid-mission. The telemetry on screen comes straight from the flight log." />
          <Reveal>
            <VideoFrame src={MEDIA.flightDemo} poster={MEDIA.poster} tag="FLIGHT TEST · UNEDITED" caption="GNSS off. Mission on." right="TELEMETRY BURNED INTO VIDEO" />
            <div className="explain">
              <div><p className="t">01 · GNSS ON</p><p>The drone flies its mission on satellites, like any other day.</p></div>
              <div><p className="t">02 · GNSS CUT</p><p>We switch satellite positioning off mid-flight. On a normal drone, drift starts here.</p></div>
              <div><p className="t">03 · VPS HOLDS</p><p>Stride VPS keeps feeding position. The drone finishes the route and lands on its mark.</p></div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHO IT'S FOR */}
      <section className="sec" id="built-for">
        <div className="wrap">
          <Head no="05" label="Built for" title="Who flies with Stride." />
          <Reveal className="bgrid">
            {BUILT_FOR.map((b) => (
              <div className="bc" key={b.h}>
                <div className="ic">{b.icon}</div>
                <h3>{b.h}</h3>
                <p className="q">{b.q}</p>
                <ul>{b.li.map((l) => <li key={l}>{l}</li>)}</ul>
                <Link href={b.href} className="tlink">{b.cta} <span>→</span></Link>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 8 · BUILT FROM THE GROUND UP — mechanical, embedded, software */}
      <section className="sec white" id="ground-up">
        <div className="wrap">
          <Head no="06" label="Our developments" title={<>Built from<br />the ground up.</>} note="We design the enclosure, the boards and the software ourselves. Full control over the product, and over how fast it scales." />
          <div className="ground">
            <Reveal className="gcard">
              <div className="gimg"><span className="k">MECHANICAL</span><Image src="/images/cad.jpg" alt="CAD drawing of the VPS module mounted on a multirotor" width={1559} height={1169} sizes="(max-width: 900px) 90vw, 30vw" /></div>
              <h3>Mechanical</h3><p>Enclosures designed and machined for flight: light, rigid, cool.</p>
            </Reveal>
            <Reveal className="gcard" delay={100}>
              <div className="gimg"><span className="k">EMBEDDED</span><PcbArt /></div>
              <h3>Embedded</h3><p>Our own boards and firmware, tuned for real-time navigation.</p>
            </Reveal>
            <Reveal className="gcard" delay={200}>
              <div className="gimg"><span className="k">SOFTWARE</span><MatchArt /></div>
              <h3>Software</h3><p>Feature tracking and map matching that turn pixels into position.</p>
            </Reveal>
          </div>
          <Reveal className="creds">
            <span className="label">Credentials</span>
            <span className="chip">IIT Kanpur Aerospace founders</span>
            <span className="chip">Incubated at SUSEC, Rajkot</span>
            <span className="chip">Made in India</span>
            <span className="chip">1,000+ flight hours</span>
          </Reveal>
        </div>
      </section>

      {/* 9 · FAQ (news archived for now) */}
      <section className="sec" id="faq">
        <div className="wrap fgrid">
          <Reveal className="side">
            <p className="label"><b>07</b>FAQ</p>
            <h2 className="h2" style={{ marginTop: 22 }}>Straight answers.</h2>
            <p>The questions OEMs and field teams ask us first.</p>
            <Link href="/contact" className="tlink">Ask an engineer <span>→</span></Link>
          </Reveal>
          <Reveal><Faq items={HOME_FAQ} /></Reveal>
        </div>
      </section>

      {/* 10 · TALK TO US — one button */}
      <Cta title={<>Bring your drone.<br />We&apos;ll switch off the GNSS.</>} text="Tell us your airframe and autopilot. An engineer, not a salesperson, replies within 24 hours." />
    </>
  );
}
