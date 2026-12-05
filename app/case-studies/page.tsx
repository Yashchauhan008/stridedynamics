import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import Cta from "@/components/Cta";
import { CASE_STUDIES } from "@/lib/data";

export const metadata: Metadata = pageMeta("/case-studies", "Case studies", "Stride VPS in the air: flight demonstrations and customer case studies of drones navigating without GNSS.");
const DESC = "Stride VPS in the air: flight demonstrations and customer case studies of drones navigating without GNSS.";

export default function CaseStudies() {
  const [lead, ...rest] = CASE_STUDIES;
  return (
    <>
      <JsonLd path="/case-studies" name="Case studies" description={DESC} type="CollectionPage" />
      <PageHero title={[<>Real flights.</>, <><em>No satellites.</em></>]} lead="Flight demonstrations of Stride VPS, from GNSS cut mid-mission to fully indoor flight. Customer case studies are added here once each customer clears them in writing." />

      <section className="sec">
        <div className="wrap">
          {lead && (
            <Reveal className="cs-lead">
              <div className="cs-img"><Image src={lead.img} alt="" fill sizes="(max-width: 900px) 92vw, 55vw" style={{ objectFit: lead.img.endsWith(".png") ? "contain" : "cover" }} /></div>
              <div className="cs-body">
                <p className="cs-meta">{lead.kind} · {lead.where}</p>
                <h2 className="h3">{lead.title}</h2>
                <dl>
                  <div><dt>Situation</dt><dd>{lead.problem}</dd></div>
                  <div><dt>What VPS did</dt><dd>{lead.approach}</dd></div>
                  <div><dt>Outcome</dt><dd>{lead.result}</dd></div>
                </dl>
                <p className="cs-prod">{lead.product}</p>
                {lead.video ? <a href={lead.video} className="btn btn-or sm" target="_blank" rel="noopener noreferrer">Watch the flight <span className="ar">→</span></a> : <span className="cs-soon">Video coming soon</span>}
              </div>
            </Reveal>
          )}

          <div className="cs-grid">
            {rest.map((c, i) => (
              <Reveal className="cs-card" key={c.slug} delay={i * 100}>
                <div className="cs-img"><Image src={c.img} alt="" fill sizes="(max-width: 900px) 92vw, 30vw" style={{ objectFit: c.img.endsWith(".png") ? "contain" : "cover" }} /></div>
                <div className="cs-body">
                  <p className="cs-meta">{c.kind} · {c.where}</p>
                  <h3>{c.title}</h3>
                  <p>{c.problem} {c.result}</p>
                  <p className="cs-prod">{c.product}</p>
                  {c.video ? <a href={c.video} className="tlink" target="_blank" rel="noopener noreferrer">Watch the flight <span>→</span></a> : <span className="cs-soon">Video coming soon</span>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>


      <Cta title={[<>Bring your drone.</>, <em key="e">We&apos;ll switch off the GNSS.</em>]} text="We publish customer results only with written approval. Tell us your airframe and mission, and an engineer replies within 24 hours." />
    </>
  );
}
