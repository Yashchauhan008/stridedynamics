/**
 * ONE source of truth for every number, product fact and list on the site.
 * (Planning doc §7: "Keep one number list and use it everywhere.")
 *
 * Anything marked TODO is waiting on real data from the Stride team.
 * Never invent a spec: unknown values render as "On request".
 */

export const NUMBERS = [
  { value: "1,000", plus: true, label: "Flight hours logged" },
  { value: "20", plus: true, label: "Airframes integrated" },
  { value: "50", plus: true, label: "Units delivered" },
  { value: "2", plus: false, label: "Products, one stack" },
] as const;

/** Media slots. Drop the files into /public/videos and set the paths here. */
export const MEDIA = {
  /** 10–15 s camera-down flight loop, no audio. TODO: real footage */
  heroVideo: null as string | null,
  /** 60–90 s flight demo with GNSS cut + telemetry burned into the video. TODO: real footage */
  flightDemo: null as string | null,
  poster: "/images/ground.jpg",
  /** Faded photo behind the closing band + footer (Karta style). TODO: swap for a real field-test photo. */
  ctaImage: "/images/launch-bw.jpg",
};

export const AIRFRAMES = ["Quadcopter", "Hexacopter", "Octocopter", "Fixed-wing", "Hybrid VTOL", "FPV", "ArduPilot", "PX4", "MAVLink", "NMEA"];

export type Status = "Shipping" | "In testing" | "Under development";

export type Product = {
  slug: "mini" | "flagship";
  no: string;
  name: string;
  status: Status;
  mode: string;
  light: string;
  tagline: string;
  personality: string;
  question: string;
  summary: string;
  bestFor: string;
  edge: string;
  airframes: string;
  range: string;
  camera: string;
  /** TODO: real figures. null renders "On request". */
  weight: string | null;
  power: string | null;
  maxAltitude: string | null;
  dark?: boolean;
  faq: { q: string; a: string }[];
};

const COMMON_FAQ = {
  gcs: { q: "Do I need a new ground station?", a: "No. VPS feeds position to ArduPilot or PX4 over MAVLink, so Mission Planner, QGroundControl or your own GCS keep working as they are." },
  support: { q: "What support do I get after delivery?", a: "An engineer from our team helps with mounting, wiring and parameters, and stays on call through your first GNSS-off flight." },
};

export const PRODUCTS: Product[] = [
  {
    slug: "mini",
    no: "01",
    name: "VPS Mini",
    status: "Shipping",
    mode: "Daylight · Compact",
    light: "Daylight",
    tagline: "Small enough for any frame. Smart enough to stay put.",
    personality: "No satellite data needed. Fly freely.",
    question: "Where am I without GNSS?",
    summary: "The compact module for small frames. Bolt it on, point it down, and your drone holds its position when GNSS doesn't.",
    bestFor: "Small quads, FPV, indoor and low-altitude work",
    edge: "Lightest in the lineup. Plug in, set params, fly.",
    airframes: "Quad · Hexa · FPV",
    range: "Close-in, low altitude",
    camera: "Daylight, downward",
    weight: null,
    power: null,
    maxAltitude: null,
    faq: [
      { q: "Will it fit my quad?", a: "If it flies ArduPilot or PX4 and has room for a small downward-facing unit, almost certainly. Send us your airframe and we'll confirm before you order." },
      COMMON_FAQ.gcs,
      { q: "Does it work indoors?", a: "Yes. VPS only needs to see textured ground below it, so warehouses, factories and mines are all fair game." },
      COMMON_FAQ.support,
    ],
  },
  {
    slug: "flagship",
    no: "02",
    name: "VPS Flagship",
    status: "Shipping",
    mode: "Daylight · Long range",
    light: "Daylight",
    tagline: "Goes further. Stays sure the whole way.",
    personality: "Built for distance, where drift adds up fast.",
    question: "How sure am I, far from home?",
    summary: "Our most proven unit. Built for higher-altitude, long-range missions where IMU drift would otherwise end the flight.",
    bestFor: "Survey, long-range missions, fixed-wing and VTOL",
    edge: "Built for altitude and distance. Our most proven unit.",
    airframes: "Quad · Hexa · Fixed-wing · VTOL",
    range: "Long range, higher altitude",
    camera: "Daylight, downward",
    weight: null,
    power: null,
    maxAltitude: null,
    faq: [
      { q: "Does it work on fixed-wing?", a: "Yes. Flagship is integrated on fixed-wing and hybrid VTOL frames as well as multirotors." },
      COMMON_FAQ.gcs,
      { q: "Does it use a map?", a: "It tracks visual features for motion, then corrects drift by matching landmarks with a preloaded satellite map, all on board." },
      COMMON_FAQ.support,
    ],
  },
];

export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

export const HOME_FAQ = [
  { q: "Does VPS replace GNSS?", a: "No, it backs it up. When GNSS is healthy, you fly as usual. When it's jammed, spoofed or gone, VPS keeps feeding position to your autopilot so the mission doesn't stop." },
  { q: "Will it work with my autopilot?", a: "VPS talks MAVLink and NMEA, so ArduPilot and PX4 treat it like any other position source. We give you the exact parameter list." },
  { q: "Does VPS stop my radio link being jammed?", a: "No. VPS protects navigation, not communication. With VPS your drone still knows where it is and can finish or return autonomously even when the link drops." },
  { q: "Does it work at night?", a: "VPS Mini and Flagship use daylight cameras, so they need enough light to see texture on the ground below. Talk to us about your mission hours and we'll tell you what to expect." },
  { q: "Will you help us integrate?", a: "Yes. The engineer who wrote our integration docs works with your team from mounting to the first GNSS-off flight." },
  { q: "Is it really made in India?", a: "Yes. Mechanical design, electronics, embedded firmware and the navigation software are designed and built by our team in Rajkot, Gujarat." },
];

export const ROLES = [
  { title: "Computer Vision Engineer", team: "Engineering", text: "Feature tracking, visual odometry, making position estimates hold up in the real world." },
  { title: "Embedded Linux Engineer", team: "Engineering", text: "Boot stack, drivers and real-time performance on our compute modules." },
  { title: "Hardware Design Engineer", team: "Hardware", text: "Boards, power, cooling and mechanical integration for flight hardware." },
  { title: "Flight Test Engineer", team: "Flight test", text: "Plan, fly and log the tests that prove every unit before it ships." },
];

/** TODO: confirm years with the team before launch. */
export const MILESTONES = [
  { year: "2023", title: "Founded", status: "Done" },
  { year: "2023", title: "Incubated at SUSEC", status: "Done" },
  { year: "—", title: "First unit shipped", status: "Done" },
  { year: "—", title: "1,000+ flight hours", status: "Done" },
  { year: "2026", title: "50+ units delivered", status: "Done" },
  { year: "2026", title: "Defence R&D programme", status: "In progress", now: true },
  { year: "Next", title: "Grants and new programmes", status: "Up next" },
] as const;

/** TODO: names, photos and LinkedIn links from the founders. */
export const FOUNDERS = [
  { role: "Founder & CEO", name: null as string | null, points: ["IIT Kanpur, Aerospace Engineering", "Runs partnerships, operations and investors", "Talks to every customer before they buy"], linkedin: null as string | null },
  { role: "Co-founder & CTO", name: null as string | null, points: ["IIT Kanpur, Aerospace Engineering", "Years in UAVs and robotics before Stride", "Leads engineering: hardware to flight test"], linkedin: null as string | null },
];

export const CONTACT_TYPES = ["Drone OEM", "Defence & security", "Operator", "Investor", "Job seeker", "Other"] as const;

/**
 * Case studies page. Customer case studies are published only once the customer clears them in writing.
 * Until then the page shows the four flight demonstrations from the DG-CD deck.
 * TODO: add each video URL (video) and the real flight numbers (result) from the team.
 */
export type CaseStudy = {
  slug: string;
  kind: "Demonstration" | "Customer";
  title: string;
  where: string;
  problem: string;
  approach: string;
  result: string;
  product: "VPS Mini" | "VPS Flagship" | "VPS Mini · VPS Flagship";
  img: string;
  video: string | null;
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "vps-demonstration",
    kind: "Demonstration",
    title: "GNSS switched off mid-mission",
    where: "Outdoor test range",
    problem: "Satellite positioning is cut partway through a planned route, the way a jammer would cut it.",
    approach: "Stride VPS takes over as the position source and keeps feeding the autopilot over MAVLink.",
    result: "The drone completes the route and lands on its mark.",
    product: "VPS Mini · VPS Flagship",
    img: "/images/ground.jpg",
    video: null,
  },
  {
    slug: "tech-demonstration",
    kind: "Demonstration",
    title: "What the module sees",
    where: "Onboard camera feed",
    problem: "Showing how position is worked out with no satellite at all.",
    approach: "Feature tracking on the live camera feed, then landmark matching against a preloaded satellite map.",
    result: "Position and velocity solved on board in real time, with drift corrected by the map.",
    product: "VPS Mini · VPS Flagship",
    img: "/images/cad.jpg",
    video: null,
  },
  {
    slug: "uav-demonstration",
    kind: "Demonstration",
    title: "Integrated on a production airframe",
    where: "Field flight",
    problem: "A drone maker needs to know the module fits and flies with their autopilot unchanged.",
    approach: "VPS mounted under the airframe and wired to an ArduPilot / PX4 flight controller. Same ground station.",
    result: "Flies its mission with VPS as the position source.",
    product: "VPS Flagship",
    img: "/images/module.png",
    video: null,
  },
  {
    slug: "indoor-demonstration",
    kind: "Demonstration",
    title: "Flying indoors, no signal at all",
    where: "Indoor facility",
    problem: "Indoors, satellite signals never arrive. No attacker needed, just a roof.",
    approach: "VPS reads the floor texture below and holds the drone's position.",
    result: "Stable, positioned flight with no GNSS from take-off to landing.",
    product: "VPS Mini",
    img: "/images/ground.jpg",
    video: null,
  },
];
