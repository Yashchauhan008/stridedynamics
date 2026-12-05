/**
 * Mission-profile maps in the Delian style: a perspective ground grid,
 * a route that draws itself as you scroll (CSS var --p from the motion engine),
 * pulsing jamming zones, a spoofer tower.
 * Pure SVG, computed on the server. No fake numbers — labels only.
 */

const W = 800, H = 440;
type P = [number, number];

/** plane coords (x 0..1000 left→right, y 0..600 far→near) → screen */
function pr([x, y]: P): P {
  const v = y / 600;
  const d = 1 + (1 - v) * 1.6;
  const sx = W / 2 + ((x - 500) * 0.8) / d;
  const sy = 64 + (360 * (1 / d - 1 / 2.6)) / (1 - 1 / 2.6);
  return [+sx.toFixed(1), +sy.toFixed(1)];
}
const path = (pts: P[]) => pts.map((p, i) => `${i ? "L" : "M"}${pr(p).join(" ")}`).join("");
const sample = (f: (t: number) => P, n = 80) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const ring = (c: P, r: number) => path(sample((t) => [c[0] + Math.cos(t * Math.PI * 2) * r, c[1] + Math.sin(t * Math.PI * 2) * r * 0.9], 64)) + "Z";
const bez = (a: P, b: P, c: P, d: P) => (t: number): P => {
  const u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
};

function Grid() {
  const lines: string[] = [];
  for (let x = 0; x <= 1000; x += 100) lines.push(path([[x, 0], [x, 600]]));
  for (let y = 0; y <= 600; y += 60) lines.push(path([[0, y], [1000, y]]));
  return (
    <g className="mm-grid">
      {lines.map((d, i) => <path key={i} d={d} />)}
      <path d={path([[0, 0], [1000, 0], [1000, 600], [0, 600]]) + "Z"} className="edge" />
    </g>
  );
}

function Pad({ at, label }: { at: P; label: string }) {
  const [x, y] = pr(at);
  const sq = path([[at[0] - 22, at[1] - 22], [at[0] + 22, at[1] - 22], [at[0] + 22, at[1] + 22], [at[0] - 22, at[1] + 22]]) + "Z";
  return (
    <g className="mm-pad">
      <path d={sq} />
      <text x={x} y={y - 18} textAnchor="middle">{label}</text>
    </g>
  );
}

function Target({ at, label, bad }: { at: P; label: string; bad?: boolean }) {
  const [x, y] = pr(at);
  return (
    <g className={`mm-tgt ${bad ? "bad" : ""}`}>
      <path d={`M${x - 7} ${y - 7}L${x + 7} ${y + 7}M${x + 7} ${y - 7}L${x - 7} ${y + 7}`} />
      <text x={x} y={y - 14} textAnchor="middle">{label}</text>
    </g>
  );
}

const DRONE = "M0 -6L2 -1L8 1L8 3L2 2L1 6L3 8L-3 8L-1 6L-2 2L-8 3L-8 1L-2 -1Z";

export function JamMap() {
  const home: P = [110, 520], goal: P = [890, 130];
  const plan = sample(bez(home, [300, 160], [640, 120], goal));
  // flies the plan until the jam zone, then wanders (IMU drift)
  const flown = [
    ...sample(bez(home, [220, 330], [300, 300], [400, 300]), 40),
    ...sample(bez([400, 300], [470, 300], [520, 380], [560, 420]), 30).slice(1),
    ...sample(bez([560, 420], [600, 450], [560, 520], [640, 560]), 30).slice(1),
  ];
  const lost = pr(flown[flown.length - 1]);
  const z1: P = [450, 300], z2: P = [690, 210];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mm" role="img" aria-label="Animated map: a drone's route crosses a jamming zone, its GNSS position is lost and it drifts off course">
      <Grid />
      <path d={path(plan)} className="mm-plan" />
      {[z1, z2].map((z, k) => (
        <g key={k} className="mm-jam" style={{ animationDelay: `${k * 0.6}s` }}>
          <path d={ring(z, k ? 80 : 110)} className="r1" />
          <path d={ring(z, k ? 55 : 75)} className="r2" />
          <path d={ring(z, k ? 28 : 38)} className="r3" />
          <circle cx={pr(z)[0]} cy={pr(z)[1]} r="2.5" className="dot" />
        </g>
      ))}
      <text x={pr(z1)[0]} y={pr([450, 180])[1]} textAnchor="middle" className="mm-lab red">GNSS JAMMER</text>
      <Pad at={home} label="LAUNCH" />
      <Target at={goal} label="OBJECTIVE" />
      <path d={path(flown)} pathLength={1} className="mm-route bad" />
      <g className="mm-drone bad" style={{ offsetPath: `path("${path(flown)}")` }}><path d={DRONE} /></g>
      <g className="mm-lost">
        <circle cx={lost[0]} cy={lost[1]} r="14" />
        <text x={lost[0] + 22} y={lost[1] + 4}>POSITION LOST</text>
      </g>
    </svg>
  );
}

export function SpoofMap() {
  const home: P = [110, 500], goal: P = [880, 150], fake: P = [930, 520];
  const planF = bez(home, [330, 220], [620, 160], goal);
  const plan = sample(planF);
  const actual = sample(bez(home, [330, 230], [560, 250], fake));
  const tower: P = [560, 70];
  const [tx, ty] = pr(tower);
  // "reported" marker rides the planned route, the real drone rides the actual one
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mm" role="img" aria-label="Animated map: a spoofer sends a fake signal; the drone reports it is on route while it actually flies somewhere else">
      <Grid />
      <g className="mm-tower">
        {[0, 1, 2].map((k) => <circle key={k} cx={tx} cy={ty} r="30" style={{ animationDelay: `${k * 0.8}s` }} />)}
        <path d={`M${tx} ${ty}L${tx - 8} ${ty + 26}M${tx} ${ty}L${tx + 8} ${ty + 26}M${tx - 5} ${ty + 14}H${tx + 5}`} />
        <text x={tx} y={ty - 12} textAnchor="middle" className="mm-lab red">SPOOFER · FAKE GNSS</text>
      </g>
      <path d={path(plan)} pathLength={1} className="mm-route ok" />
      <path d={path(actual)} pathLength={1} className="mm-route bad" />
      <Pad at={home} label="LAUNCH" />
      <Target at={goal} label="OBJECTIVE" />
      <Target at={fake} label="WHERE IT ENDS UP" bad />
      <g className="mm-ghost" style={{ offsetPath: `path("${path(plan)}")` }}>
        <circle r="9" /><text x="14" y="4">REPORTED · ON ROUTE</text>
      </g>
      <g className="mm-drone bad" style={{ offsetPath: `path("${path(actual)}")` }}><path d={DRONE} /></g>
    </svg>
  );
}
