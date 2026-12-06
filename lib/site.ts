/**
 * Public origin used for canonical URLs, Open Graph images, sitemap and robots.
 * Set NEXT_PUBLIC_SITE_URL in the host's env (e.g. Vercel) when the final domain is live.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://stridedynamics.yashchauhan.pro").replace(/\/$/, "");

export const SITE = {
  name: "Stride Dynamics",
  legalName: "Stride Dynamics Private Limited",
  title: "Stride Dynamics | Visual positioning for GNSS-denied drones",
  description:
    "Stride VPS keeps drones navigating when GNSS (GPS) is jammed, spoofed or gone. Plug-and-play with ArduPilot and PX4 over MAVLink. Made in India.",
  email: "info@stridedynamics.com",
  linkedin: "https://www.linkedin.com/company/stride-dynamics/",
  city: "Rajkot, Gujarat, India",
  ogImage: "/og-light.png",
};

export const NAV = [
  { href: "/technology", label: "Technology" },
  { href: "/products", label: "Products" },
  { href: "/case-studies", label: "Case studies" },
  { href: "/about", label: "About" },
  { href: "/careers", label: "Careers" },
];

export const ROUTES = ["/", "/technology", "/products", "/products/mini", "/products/flagship", "/case-studies", "/about", "/careers", "/contact", "/privacy", "/terms"];

/** Per-page metadata: title, description, canonical, and Open Graph/Twitter with the page's own URL. */
export function pageMeta(path: string, title: string, description: string) {
  const full = `${title} | ${SITE.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website" as const,
      siteName: SITE.name,
      locale: "en_IN",
      url: path,
      title: full,
      description,
      images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Stride Dynamics: visual positioning for drones when GNSS is jammed, spoofed or gone." }],
    },
    twitter: { card: "summary_large_image" as const, title: full, description, images: [{ url: SITE.ogImage, alt: "Stride Dynamics Visual Positioning System" }] },
  };
}
