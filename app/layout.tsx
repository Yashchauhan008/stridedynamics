import type { Metadata, Viewport } from "next";
import { Poppins, Sora, Barlow_Condensed } from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Loader from "@/components/motion/Loader";
import Motion from "@/components/motion/Motion";
import Script from "next/script";
import "lenis/dist/lenis.css";
import { SITE, SITE_URL } from "@/lib/site";
import "./globals.css";
import "./motion.css";

// Type: Poppins (text), Barlow Condensed (headlines), Sora (buttons, nav, labels, telemetry)
const sans = Poppins({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const display = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const mono = Sora({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.legalName }],
  creator: SITE.legalName,
  publisher: SITE.legalName,
  category: "technology",
  keywords: [
    "visual positioning system",
    "VPS",
    "GNSS-denied navigation",
    "vision-based navigation",
    "UAV navigation",
    "drone navigation",
    "GNSS jamming",
    "GPS spoofing",
    "anti-jamming drone navigation",
    "MAVLink",
    "NMEA",
    "PX4",
    "ArduPilot",
    "Stride Dynamics",
    "aerial robotics India",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: "en_IN",
    url: "/",
    title: SITE.title,
    description: SITE.description,
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Stride Dynamics — visual positioning for drones when GNSS is jammed, spoofed or gone." }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
    images: [{ url: SITE.ogImage, alt: "Stride Dynamics Visual Positioning System" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#F4F2EE",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable} ${display.variable}`}>
      <body>
        <Script id="js-flag" strategy="beforeInteractive">{"var h=document.documentElement;h.classList.add('js');try{if(!sessionStorage.getItem('stride-intro')){h.classList.add('wait');setTimeout(function(){h.classList.remove('wait')},9000)}}catch(e){}"}</Script>
        <Loader />
        <a className="skip" href="#main">Skip to content</a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <Motion />
      </body>
    </html>
  );
}
