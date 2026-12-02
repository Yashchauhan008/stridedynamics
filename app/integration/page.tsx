import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Head from "@/components/Head";
import Reveal from "@/components/Reveal";
import Faq from "@/components/Faq";
import Cta from "@/components/Cta";
import FitCheck from "@/components/FitCheck";
import { AirframeIcons } from "@/components/Art";
import { INTEGRATION_FAQ } from "@/lib/data";

export const metadata: Metadata = {
  title: "Integration",
  description: "Integrate Stride VPS with ArduPilot or PX4 over MAVLink or NMEA. Five steps from box to first GNSS-off flight, 20+ supported airframes, free fit check.",
  alternates: { canonical: "/integration" },
};

const STEPS = [
  { h: "Mount", p: "Fix the unit, cameras facing straight down, clear view of the ground." },
  { h: "Wire", p: "Connect VPS to your flight controller. The wiring diagram is in the docs." },
  { h: "Set params", p: "A few parameters in ArduPilot or PX4. We give you the exact list." },
  { h: "Bench test", p: "Check VPS position is streaming before the props go on." },
  { h: "First flight", p: "Fly with GNSS on, then switch it off and watch it hold." },
];

export default function Integration() {
  return (
    <>
      <PageHero label="Integration" title={[<>From box to</>, <><em>first flight.</em></>]} lead="VPS talks MAVLink to ArduPilot and PX4. No new GCS, no new workflow. And our engineers stay on call till you're flying.">
        <div className="btns"><a href="#fit" className="btn btn-or">Free fit check <span className="ar">↓</span></a></div>
      </PageHero>

      <section className="sec">
        <div className="wrap">
          <Head no="01" label="The stack" title="One box in. Nothing else changes." note="VPS sits next to your flight controller and feeds it position. Everything downstream works the way it always has." />
          <Reveal className="stack">
            <div className="node star"><small>On your drone</small><b>Stride VPS</b></div><div className="conn" />
            <div className="node"><small>Protocol</small><b>MAVLink<br />/ NMEA</b></div><div className="conn" />
            <div className="node"><small>Flight controller</small><b>ArduPilot<br />/ PX4</b></div><div className="conn" />
            <div className="node dashed"><small>Unchanged</small><b>Your GCS<br />&amp; workflow</b></div>
          </Reveal>
        </div>
      </section>

      <section className="sec alt">
        <div className="wrap">
          <Head no="02" label="The steps" title="Five steps. Then you fly." note="Every step is in the integration docs. If you get stuck, the engineer who wrote them picks up." />
          <Reveal className="stepsH">
            {STEPS.map((s, i) => <div key={s.h}><p className="sn">0{i + 1}</p><h4>{s.h}</h4><p>{s.p}</p></div>)}
          </Reveal>
          <div className="btns" style={{ marginTop: 56 }}>
            <Link href="/contact?type=oem" className="btn btn-ink">Request integration docs <span className="ar">→</span></Link>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <Head no="03" label="Supported airframes" title="20+ airframes. Probably yours." note="Multirotor, fixed-wing and hybrid VTOL on ArduPilot and PX4. Flying something else? Ask us." />
          <Reveal className="airframes">
            {Object.entries(AirframeIcons).map(([name, icon]) => <div key={name}>{icon}<b>{name}</b></div>)}
          </Reveal>
        </div>
      </section>

      <section className="sec alt">
        <div className="wrap cols2" style={{ gap: "clamp(32px, 6vw, 80px)", alignItems: "start" }}>
          <Reveal>
            <p className="label"><b>04</b>Integration FAQ</p>
            <h2 className="h2" style={{ margin: "22px 0 26px" }}>Before you switch.</h2>
            <Faq items={INTEGRATION_FAQ} />
          </Reveal>
          <Reveal delay={100}><FitCheck /></Reveal>
        </div>
      </section>

      <Cta title={[<>Stuck on a step?</>, <>Talk to the engineer.</>]} text="Not a ticket queue. The person who wrote the integration docs replies." />
    </>
  );
}
