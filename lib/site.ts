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
  ogImage: "/og.png",
};

export const NAV = [
  { href: "/technology", label: "Technology" },
  { href: "/products", label: "Products" },
  { href: "/integration", label: "Integration" },
  { href: "/applications", label: "Applications" },
  { href: "/about", label: "About" },
  { href: "/careers", label: "Careers" },
];

export const ROUTES = ["/", "/technology", "/products", "/products/mini", "/products/flagship", "/products/thermal", "/integration", "/applications", "/about", "/careers", "/contact", "/investors", "/privacy", "/terms"];
