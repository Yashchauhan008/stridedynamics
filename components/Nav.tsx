"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV } from "@/lib/site";

/** Fixed top bar. Transparent over the hero, frosted paper once scrolled; hides on scroll-down. */
export default function Nav() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    last.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      if (Math.abs(y - last.current) > 6) {
        setHidden(y > 160 && y > last.current);
        last.current = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // lock page scroll while the drawer is open
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isOn = (href: string) => path === href || path.startsWith(href + "/");

  return (
    <header className={`topbar ${scrolled ? "scrolled" : path === "/" ? "on-dark" : ""} ${hidden && !open ? "hide" : ""} ${open ? "open" : ""}`}>
      <div className="wrap topbar-in">
        <Link href="/" className="brand" aria-label="Stride Dynamics home">
          <Image src="/images/logo.png" alt="Stride Dynamics" width={264} height={77} priority />
        </Link>
        <nav aria-label="Primary">
          <ul className="navlinks">
            {NAV.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={isOn(l.href) ? "on" : ""} aria-current={isOn(l.href) ? "page" : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="nav-r">
          <Link href="/contact" className="btn btn-or sm">Talk to engineering <span className="ar">→</span></Link>
          <button className="burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="drawer" onClick={() => setOpen((o) => !o)}>
            <span />
          </button>
        </div>
      </div>
      <span className="nprog" aria-hidden="true" />
      <div className="drawer" id="drawer" inert={!open}>
        <ul>
          {NAV.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={isOn(l.href) ? "on" : ""} onClick={() => setOpen(false)}>{l.label} <span className="mono">→</span></Link>
            </li>
          ))}
        </ul>
        <Link href="/contact" className="btn btn-or" onClick={() => setOpen(false)}>Talk to engineering <span className="ar">→</span></Link>
      </div>
    </header>
  );
}
