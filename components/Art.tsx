/* Inline SVG illustrations. Light-theme line art, one orange accent, red for failure. */

const INK = "#0B0F14";
const OR = "#E85D2F";
const RED = "#C8361C";
const MUT = "#8A929D";
const GREEN = "#1F9D55";

function Drone({ x, y, s = 1, color = INK, ghost = false }: { x: number; y: number; s?: number; color?: string; ghost?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={2} fill={ghost ? "none" : "#fff"} strokeDasharray={ghost ? "4 4" : undefined} strokeLinecap="round">
      <path d="M-34 -10 H-14 M14 -10 H34" />
      <path d="M-40 -16 H-28 M28 -16 H40" strokeWidth={3} />
      <path d="M-34 -10 V-16 M34 -10 V-16" />
      <path d="M-16 -8 C-14 -16 14 -16 16 -8 L14 6 H-14 Z" />
      <circle cx={0} cy={0} r={4} />
      <path d="M-10 6 L-16 16 M10 6 L16 16" />
    </g>
  );
}

function Sat({ x, y, s = 1, color = INK }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-30)`} stroke={color} strokeWidth={1.8} fill="#fff">
      <rect x={-6} y={-8} width={12} height={16} />
      <rect x={-26} y={-5} width={16} height={10} />
      <rect x={10} y={-5} width={16} height={10} />
      <path d="M-18 -5 V5 M18 -5 V5" />
      <path d="M0 8 V13 M-5 16 Q0 11 5 16" fill="none" />
    </g>
  );
}

function Mark({ x, y, ok }: { x: number; y: number; ok: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={12} fill={ok ? GREEN : RED} />
      {ok ? <path d="M-5 0 L-1 4 L6 -4" stroke="#fff" strokeWidth={2.4} fill="none" /> : <path d="M-4.5 -4.5 L4.5 4.5 M4.5 -4.5 L-4.5 4.5" stroke="#fff" strokeWidth={2.4} />}
    </g>
  );
}

function Tower({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={2} fill="none">
      <path d="M-14 30 L0 -6 L14 30 M-9 16 H9 M-6 6 H6 M-14 30 L9 16 M14 30 L-9 16" />
      <rect x={-7} y={-16} width={14} height={10} fill={INK} />
      <path d="M-16 -20 Q-22 -11 -16 -2 M16 -20 Q22 -11 16 -2 M-22 -24 Q-30 -11 -22 2 M22 -24 Q30 -11 22 2" stroke={RED} />
    </g>
  );
}

function Remote({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={2} fill="#fff">
      <rect x={-22} y={-12} width={44} height={26} rx={10} />
      <circle cx={-10} cy={2} r={4} /><circle cx={10} cy={2} r={4} />
      <path d="M0 -12 V-22" /><circle cx={0} cy={-24} r={2.5} fill={INK} />
    </g>
  );
}

/** Jamming explainer: drone inside a jammed dome loses satellites and the link. */
export function JamArt() {
  return (
    <svg viewBox="0 0 640 440" role="img" aria-label="A jammer creates a dome around the drone. Signals from satellites and from the pilot's controller can't get through, so the drone loses its position.">
      <defs>
        <pattern id="noise" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill={RED} opacity=".18" /></pattern>
      </defs>
      <path d="M-70 440 A270 270 0 0 1 470 440 Z" fill="#E9E6E0" />
      <path d="M-70 440 A270 270 0 0 1 470 440 Z" fill="url(#noise)">
        <animate attributeName="opacity" values=".5;1;.5" dur="1.4s" repeatCount="indefinite" />
      </path>
      <Sat x={390} y={58} /><Sat x={480} y={42} /><Sat x={570} y={66} />
      <g stroke={INK} strokeDasharray="2 5" strokeWidth={1.4}>
        <path d="M390 72 L330 150" /><path d="M480 56 L498 210" /><path d="M498 260 L580 360" /><path d="M300 250 L560 360" />
      </g>
      <Mark x={346} y={130} ok={false} /><Mark x={418} y={300} ok={false} />
      <Mark x={488} y={130} ok /><Mark x={548} y={318} ok />
      <Drone x={500} y={236} s={1.1} />
      <g>
        <Drone x={240} y={250} s={1.25} color={RED} />
        <animateTransform attributeName="transform" type="translate" values="0 0; -14 10; 10 18; -6 4; 0 0" dur="4s" repeatCount="indefinite" />
      </g>
      <text x={196} y={206} fontFamily="monospace" fontSize={13} fill={RED} letterSpacing="1.5">⚠ POSITION LOST</text>
      <Tower x={70} y={380} />
      <Remote x={590} y={380} />
      <g fontFamily="monospace" fontSize={12} letterSpacing="1.5" fill={MUT}>
        <text x={110} y={420}>JAMMED REGION</text>
        <text x={430} y={420}>CLEAR AIRSPACE</text>
      </g>
    </svg>
  );
}

/** Spoofing explainer: a fake signal moves where the drone thinks it is. */
export function SpoofArt() {
  return (
    <svg viewBox="0 0 640 440" role="img" aria-label="A spoofer sends a fake satellite signal. The drone believes it is on its planned route while actually flying somewhere else.">
      <g stroke="rgba(11,15,20,.07)">{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 56} 0 V440`} />)}{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M0 ${i * 56} H640`} />)}</g>
      <Sat x={140} y={50} /><Sat x={250} y={36} />
      {/* planned + believed route */}
      <path d="M60 380 C 180 340, 260 260, 360 230 S 520 150, 590 100" fill="none" stroke={INK} strokeWidth={2} strokeDasharray="3 7" />
      {/* actual route pulled away */}
      <path d="M60 380 C 160 350, 230 320, 300 330 S 440 390, 560 410" fill="none" stroke={RED} strokeWidth={2.6} strokeDasharray="10 7">
        <animate attributeName="stroke-dashoffset" values="0;-34" dur="1.2s" repeatCount="indefinite" />
      </path>
      <circle cx={60} cy={380} r={6} fill="#fff" stroke={INK} strokeWidth={2} />
      <circle cx={590} cy={100} r={8} fill="none" stroke={INK} strokeWidth={2} /><circle cx={590} cy={100} r={2.5} fill={INK} />
      {/* spoofer */}
      <g transform="translate(470 250)">
        <rect x={-24} y={-16} width={48} height={32} fill={RED} />
        <text x={0} y={5} textAnchor="middle" fontFamily="monospace" fontSize={11} fill="#fff" letterSpacing="1">FAKE</text>
        {[22, 36, 50].map((r) => (
          <circle key={r} r={r} fill="none" stroke={RED} opacity={0.5}>
            <animate attributeName="r" values={`${r};${r + 24}`} dur="1.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" values=".5;0" dur="1.8s" repeatCount="indefinite" />
          </circle>
        ))}
      </g>
      <Drone x={420} y={176} s={0.95} color={MUT} ghost />
      <text x={352} y={142} fontFamily="monospace" fontSize={12} fill={MUT} letterSpacing="1.4">WHERE IT THINKS IT IS</text>
      <Drone x={520} y={392} s={0.95} color={RED} />
      <text x={330} y={430} fontFamily="monospace" fontSize={12} fill={RED} letterSpacing="1.4">WHERE IT ACTUALLY IS</text>
      <g fontFamily="monospace" fontSize={12} letterSpacing="1.4" fill={INK}><text x={70} y={410}>LAUNCH</text><text x={520} y={78}>TARGET</text></g>
    </svg>
  );
}

/** Hero HUD: crosshair + tracked ground features. Viewbox 400x400. */
export function HeroHud() {
  const pts = [[70, 90], [150, 56], [300, 70], [340, 150], [60, 220], [120, 310], [230, 340], [330, 290], [270, 210], [140, 170], [200, 110], [360, 360], [40, 350]];
  return (
    <svg className="hud" viewBox="0 0 400 400" aria-hidden="true">
      <g stroke={OR} fill="none">
        <g strokeWidth={0.8} opacity={0.5} strokeDasharray="2 4">
          <path d="M70 90 L150 56 L200 110 L140 170 L70 90 M200 110 L300 70 L340 150 L270 210 L200 110 M140 170 L60 220 L120 310 L230 340 L270 210 L140 170 M270 210 L330 290 L230 340" />
        </g>
        {pts.map(([x, y], i) => (
          <g key={i} className="pt">
            <rect x={x - 4.5} y={y - 4.5} width={9} height={9} strokeWidth={1.3} />
            <path d={`M${x} ${y} l-12 7`} strokeWidth={1} opacity={0.7} />
          </g>
        ))}
        <circle className="pulse" cx={200} cy={200} r={44} strokeWidth={1.2} />
        <g className="ring" strokeWidth={1.4}>
          <circle cx={200} cy={200} r={62} strokeDasharray="30 12" />
        </g>
        <g strokeWidth={1.8}>
          <circle cx={200} cy={200} r={5} fill={OR} />
          <path d="M200 112 V160 M200 240 V288 M112 200 H160 M240 200 H288" />
          <path d="M128 128 h22 M128 128 v22 M272 128 h-22 M272 128 v22 M128 272 h22 M128 272 v-22 M272 272 h-22 M272 272 v-22" />
        </g>
      </g>
      <g className="hud-lab" fontFamily="monospace" fontSize={10} letterSpacing="1.4">
        <rect x={280} y={110} width={112} height={36} fill="rgba(11,15,20,.82)" />
        <text x={288} y={125} fill={OR}>LOCK ▸ FEATURES</text>
        <text x={288} y={139} fill="#C8CED6">SRC: VISUAL</text>
      </g>
    </svg>
  );
}

/** PCB traces mesh for "Embedded". */
export function PcbArt() {
  const traces = [
    "M0 60 H90 L120 90 H220 L250 60 H400", "M0 120 H60 L90 150 H180", "M400 140 H300 L270 170 H200",
    "M0 260 H110 L150 220 H260 L290 250 H400", "M0 300 H70 L100 330 H200 L230 300 H330", "M60 0 V40 L90 70",
    "M330 0 V50 L300 80 V110", "M150 400 V350 L180 320", "M270 400 V360 L300 330 H400", "M30 400 V340",
  ];
  return (
    <svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width={400} height={340} fill="#0F2A1E" />
      <g stroke="#2E6B4F" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">{traces.map((d) => <path key={d} d={d} />)}</g>
      <g stroke="#D9A441" strokeWidth={2} fill="none" strokeDasharray="14 400" strokeLinecap="round">
        {traces.map((d, i) => (
          <path key={d} d={d}><animate attributeName="stroke-dashoffset" values="0;-414" dur={`${2.4 + (i % 4) * 0.5}s`} repeatCount="indefinite" /></path>
        ))}
      </g>
      <g fill="#C9A24A">{[[90, 60], [220, 90], [180, 150], [200, 170], [110, 260], [260, 220], [100, 330], [330, 300], [90, 70], [300, 110], [180, 320], [300, 330]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} />)}</g>
      <rect x={150} y={170} width={100} height={70} rx={3} fill="#111" stroke="#3a3a3a" />
      <g stroke="#8a8a8a" strokeWidth={2}>{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${158 + i * 12} 170 v-8 M${158 + i * 12} 240 v8`} />)}</g>
      <text x={200} y={210} textAnchor="middle" fontFamily="monospace" fontSize={11} fill="#cfcfcf" letterSpacing="1.5">STRIDE</text>
    </svg>
  );
}

/** Software: live frame matched against a preloaded satellite map. */
export function MatchArt() {
  const pairs = [[60, 180, 260, 170], [120, 230, 320, 220], [70, 270, 270, 262], [150, 200, 350, 196], [110, 290, 310, 284]];
  return (
    <svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <clipPath id="l"><rect x={20} y={40} width={160} height={260} /></clipPath>
        <clipPath id="r"><rect x={220} y={40} width={160} height={260} /></clipPath>
      </defs>
      <rect width={400} height={340} fill="#11161D" />
      <image href="/images/ground.jpg" x={-200} y={-160} width={720} height={412} clipPath="url(#l)" preserveAspectRatio="xMidYMid slice" style={{ filter: "brightness(1.5)" }} />
      <image href="/images/ground.jpg" x={0} y={-160} width={720} height={412} clipPath="url(#r)" preserveAspectRatio="xMidYMid slice" style={{ filter: "grayscale(1) brightness(1.6) contrast(1.2)" }} opacity={0.85} />
      <rect x={20} y={40} width={160} height={260} fill="none" stroke="#fff" strokeOpacity={0.5} />
      <rect x={220} y={40} width={160} height={260} fill="none" stroke="#fff" strokeOpacity={0.5} />
      <g stroke={OR} strokeWidth={1.2} fill="none">
        {pairs.map(([a, b, c, d], i) => (
          <g key={i}>
            <rect x={a - 4} y={b - 4} width={8} height={8} /><rect x={c - 4} y={d - 4} width={8} height={8} />
            <path d={`M${a} ${b} L${c} ${d}`} strokeDasharray="200" strokeDashoffset="200">
              <animate attributeName="stroke-dashoffset" values="200;0;0;200" keyTimes="0;.35;.8;1" dur="4s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
            </path>
          </g>
        ))}
      </g>
      <g fontFamily="monospace" fontSize={10} letterSpacing="1.4" fill="#C8CED6">
        <text x={20} y={30}>LIVE FRAME</text><text x={220} y={30}>SATELLITE MAP</text>
        <text x={20} y={322} fill={OR}>MATCH ▸ POSITION FIX</text>
      </g>
    </svg>
  );
}

/** Top view: planned path, IMU-only drift, with-Stride path. Illustrative shape; real log replaces it. */
export function DriftMap() {
  return (
    <svg viewBox="0 0 620 380" role="img" aria-label="After GNSS is lost, the IMU-only path drifts away from the route while the Stride VPS path stays on it.">
      <g stroke="rgba(11,15,20,.07)">{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 56} 0 V380`} />)}{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M0 ${i * 56} H620`} />)}</g>
      <path d="M50 330 C 160 300, 220 220, 320 190 S 500 110, 580 60" fill="none" stroke={OR} strokeWidth={3} />
      <path d="M210 245 C 280 230, 340 250, 390 290 S 470 350, 560 350" fill="none" stroke={MUT} strokeWidth={2.5} strokeDasharray="8 6" />
      <g transform="translate(210 245)"><circle r={14} fill="rgba(200,54,28,.12)" stroke={RED} /><path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke={RED} strokeWidth={2} /></g>
      <circle cx={50} cy={330} r={6} fill="#fff" stroke={INK} strokeWidth={2} />
      <circle cx={580} cy={60} r={8} fill={OR} /><circle cx={560} cy={350} r={6} fill={MUT} />
      <g fontFamily="monospace" fontSize={12} letterSpacing="1.3">
        <text x={130} y={280} fill={RED}>GNSS LOST</text>
        <text x={430} y={50} fill={OR}>WITH STRIDE VPS</text>
        <text x={430} y={374} fill={MUT}>IMU ONLY</text>
        <text x={40} y={360} fill={INK}>LAUNCH</text>
      </g>
    </svg>
  );
}

export function ErrorChart() {
  return (
    <svg viewBox="0 0 620 380" role="img" aria-label="Position error over time after GNSS is lost: IMU-only error keeps growing, Stride VPS error stays flat.">
      <g fontFamily="monospace" fontSize={11} fill={MUT} letterSpacing="1">
        <line x1={60} y1={30} x2={60} y2={320} stroke={INK} strokeOpacity={0.3} /><line x1={60} y1={320} x2={600} y2={320} stroke={INK} strokeOpacity={0.3} />
        {[240, 160, 80].map((y) => <line key={y} x1={60} y1={y} x2={600} y2={y} stroke={INK} strokeOpacity={0.07} />)}
        <text x={64} y={346}>GNSS LOST</text><text x={530} y={346}>TIME →</text>
        <text x={-230} y={40} transform="rotate(-90)">POSITION ERROR →</text>
      </g>
      <line x1={60} y1={30} x2={60} y2={320} stroke={RED} strokeDasharray="3 4" />
      <path d="M60 316 C 160 310, 260 280, 340 220 S 500 80, 600 40" fill="none" stroke={MUT} strokeWidth={2.5} strokeDasharray="8 6" />
      <path d="M60 316 C 160 312, 300 306, 600 304" fill="none" stroke={OR} strokeWidth={3} />
      <g fontFamily="monospace" fontSize={12} letterSpacing="1"><text x={440} y={70} fill={MUT}>IMU ONLY</text><text x={440} y={292} fill={OR}>WITH STRIDE VPS</text></g>
    </svg>
  );
}

/** Feature tracking overlay on terrain. */
export function TrackArt() {
  const pts = Array.from({ length: 22 }, (_, i) => [60 + ((i * 137) % 680), 50 + ((i * 89) % 340)]);
  return (
    <svg viewBox="0 0 800 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width={800} height={460} fill="#0B0F14" />
      <image href="/images/ground.jpg" x={-100} y={-200} width={1000} height={573} preserveAspectRatio="xMidYMid slice" style={{ filter: "brightness(1.4)" }} />
      <g stroke={OR} fill="none">
        {pts.map(([x, y], i) => (
          <g key={i}>
            <rect x={x - 4} y={y - 4} width={8} height={8} strokeWidth={1.3}>
              <animate attributeName="opacity" values="1;.3;1" dur="2.4s" begin={`${(i % 6) * 0.3}s`} repeatCount="indefinite" />
            </rect>
            <path d={`M${x} ${y} l-${14 + (i % 3) * 5} ${8 + (i % 2) * 4}`} strokeWidth={1} opacity={0.8} />
          </g>
        ))}
      </g>
      <text x={20} y={440} fill={OR} fontFamily="monospace" fontSize={12} letterSpacing="1.5">TRACKING ▸ FEATURES FRAME TO FRAME</text>
    </svg>
  );
}

export const Icons = {
  oem: <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="5" cy="5" r="3.5" /><circle cx="21" cy="5" r="3.5" /><circle cx="5" cy="21" r="3.5" /><circle cx="21" cy="21" r="3.5" /><rect x="10" y="10" width="6" height="6" /><path d="M7.5 7.5 L10 10 M18.5 7.5 L16 10 M7.5 18.5 L10 16 M18.5 18.5 L16 16" /></svg>,
  shield: <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M13 2 L23 6 V13 C23 19 18 23 13 24 C8 23 3 19 3 13 V6 Z" /><path d="M8.5 13 L12 16.5 L18 10" /></svg>,
  target: <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="13" cy="13" r="10" /><circle cx="13" cy="13" r="3" /><path d="M13 1 V6 M13 20 V25 M1 13 H6 M20 13 H25" /></svg>,
};

export const AirframeIcons: Record<string, React.ReactNode> = {
  Quadcopter: <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="8" cy="8" r="6" /><circle cx="32" cy="8" r="6" /><circle cx="8" cy="32" r="6" /><circle cx="32" cy="32" r="6" /><rect x="15" y="15" width="10" height="10" /><path d="M12 12 L15 15 M28 12 L25 15 M12 28 L15 25 M28 28 L25 25" /></svg>,
  Hexacopter: <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="20" cy="5" r="4.5" /><circle cx="33" cy="12.5" r="4.5" /><circle cx="33" cy="27.5" r="4.5" /><circle cx="20" cy="35" r="4.5" /><circle cx="7" cy="27.5" r="4.5" /><circle cx="7" cy="12.5" r="4.5" /><circle cx="20" cy="20" r="5" /></svg>,
  Octocopter: <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6">{Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <circle key={i} cx={20 + 15 * Math.cos(a)} cy={20 + 15 * Math.sin(a)} r="3.6" />; })}<circle cx="20" cy="20" r="5" /></svg>,
  "Fixed-wing": <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M20 4 V36 M4 18 L20 14 L36 18 M13 33 H27" /></svg>,
  "Hybrid VTOL": <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M20 6 V36 M4 20 L20 16 L36 20 M14 33 H26" /><circle cx="10" cy="10" r="4" /><circle cx="30" cy="10" r="4" /><circle cx="10" cy="28" r="4" /><circle cx="30" cy="28" r="4" /></svg>,
  FPV: <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M8 8 L32 32 M32 8 L8 32" /><circle cx="8" cy="8" r="5" /><circle cx="32" cy="8" r="5" /><circle cx="8" cy="32" r="5" /><circle cx="32" cy="32" r="5" /><rect x="16" y="15" width="8" height="10" fill="currentColor" /></svg>,
};
