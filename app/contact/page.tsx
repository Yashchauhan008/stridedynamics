import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMeta("/contact", "Talk to engineering", "Contact Stride Dynamics. Your message goes to the engineer who'll do the work, with a reply within 24 hours. Rajkot, Gujarat, India.");
const DESC = "Contact Stride Dynamics. Your message goes to the engineer who'll do the work, with a reply within 24 hours. Rajkot, Gujarat, India.";

const ROUTES = [["OEM · integration", "Engineering team"], ["Defence", "Founders, directly"], ["Investors", "Founder & CEO"], ["Careers", "Hiring team"]];

export default function Contact() {
  return (
    <>
      <JsonLd path="/contact" name="Contact" description={DESC} type="ContactPage" />
      <section className="phero">
        <div className="wrap cols2 contact-grid" style={{ gap: "clamp(calc(40px * var(--z)), 6vw, calc(80px * var(--z)))", alignItems: "start" }}>
          <div>
            <h1 className="h1">Talk to<br /><em>engineering.</em></h1>
            <p className="lead" style={{ marginTop: 26 }}>Not a sales inbox. Your message goes to the engineer who&apos;ll do the work.</p>
            <div className="promise"><b>24h</b><span>An engineer replies within 24 hours.</span></div>
            <div>{ROUTES.map(([k, v]) => <div className="route" key={k}><span>{k}</span><span>{v}</span></div>)}</div>
          </div>
          <Reveal><ContactForm /></Reveal>
        </div>
      </section>

      <section className="sec alt">
        <div className="wrap split" style={{ gridTemplateColumns: "1fr 1.5fr", alignItems: "stretch" }}>
          <div>
            <h2 className="h2" style={{ marginTop: 22, fontSize: "clamp(calc(36px * var(--z)), 4.4vw, calc(56px * var(--z)))" }}>Rajkot, Gujarat.</h2>
            <p style={{ color: "var(--mut)", fontSize: 17, marginTop: 22 }}>{SITE.legalName}<br />SUSEC, Rajkot<br />Gujarat, India</p>
            <p className="mono" style={{ color: "var(--or-ink)", fontSize: 12, letterSpacing: ".12em", marginTop: 20 }}>22.3039° N · 70.8022° E</p>
            <p style={{ marginTop: 20 }}><a className="tlink" href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
            <div className="btns" style={{ marginTop: 32 }}>
              <a className="btn btn-line sm" href="https://www.google.com/maps/search/?api=1&query=22.3039,70.8022" target="_blank" rel="noopener noreferrer">Get directions <span className="ar">↗</span></a>
            </div>
          </div>
          <div className="map">
            <iframe title="Map of Rajkot, Gujarat" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://www.openstreetmap.org/export/embed.html?bbox=70.74%2C22.26%2C70.86%2C22.34&layer=mapnik&marker=22.3039%2C70.8022" />
          </div>
        </div>
      </section>
    </>
  );
}
