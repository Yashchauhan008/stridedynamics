import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";

const COLS = [
  { h: "Products", links: [["VPS Mini", "/products/mini"], ["VPS Flagship", "/products/flagship"], ["VPS Thermal", "/products/thermal"], ["Compare", "/products#compare"]] },
  { h: "Company", links: [["Technology", "/technology"], ["Integration", "/integration"], ["Applications", "/applications"], ["About", "/about"], ["Careers", "/careers"]] },
  { h: "Resources", links: [["Investor relations", "/investors"], ["Patents & IP", "/investors#ip"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
  { h: "Contact", links: [["Talk to engineering", "/contact"], [SITE.email, `mailto:${SITE.email}`], ["LinkedIn", SITE.linkedin]] },
] as const;

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="fg">
          <div className="about">
            <Link href="/" className="logo" aria-label="Stride Dynamics home">
              <Image src="/images/logo.png" alt="Stride Dynamics" width={280} height={81} />
            </Link>
            <p>Visual positioning for drones that have to keep flying when GNSS doesn&apos;t.</p>
            <div className="coords">22.3039° N · 70.8022° E<br />Rajkot, Gujarat · India</div>
          </div>
          {COLS.map((c) => (
            <div key={c.h}>
              <h4>{c.h}</h4>
              <ul>
                {c.links.map(([label, href]) => (
                  <li key={label}>
                    {href.startsWith("http") ? (
                      <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>
                    ) : href.startsWith("mailto") ? (
                      <a href={href}>{label}</a>
                    ) : (
                      <Link href={href}>{label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="fbot">
          <span>© 2026 {SITE.legalName}</span>
          <span>Designed, built and flight-tested in India</span>
        </div>
      </div>
    </footer>
  );
}
