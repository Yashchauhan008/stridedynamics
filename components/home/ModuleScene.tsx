/**
 * Pinned scroll scene (Sightec line-art drone + Delian "module snaps on, camera cone opens").
 * Drone follows the CAD line style (public/images/cad.jpg); module follows the product render (module.png).
 * Driven by --q (= scroll progress through the pinned section; 1 on small screens).
 */
const STEPS = [
  { h: "All-in-one", p: "Cameras, edge computer, precision IMU and barometer in one module." },
  { h: "Plug and play", p: "Wire it to the flight controller, set a few params, fly." },
  { h: "On board", p: "Every calculation runs on the module. Nothing to jam." },
  { h: "Backs up GNSS", p: "Takes over the moment satellites go quiet or lie." },
];

const CALLOUTS = [
  { k: "CAMERAS ×3", x: 446, y: 347, lx: 240, ly: 470 },
  { k: "EDGE COMPUTE", x: 520, y: 300, lx: 760, ly: 410 },
  { k: "IMU", x: 560, y: 326, lx: 760, ly: 470 },
  { k: "BAROMETER", x: 456, y: 300, lx: 240, ly: 410 },
];

function Ground() {
  const rows = [470, 500, 540, 590, 650];
  const cols = Array.from({ length: 13 }, (_, i) => i - 6);
  return (
    <g className="ms-ground">
      {rows.map((y) => <path key={y} d={`M0 ${y}H1000`} />)}
      {cols.map((c) => <path key={c} d={`M${500 + c * 34} 460L${500 + c * 150} 700`} />)}
    </g>
  );
}

/** One motor + prop. `far` = rear pair, drawn smaller and lighter for depth. */
function Rotor({ x, y, far = false }: { x: number; y: number; far?: boolean }) {
  const s = far ? 0.78 : 1;
  return (
    <g className={`ms-rotor ${far ? "far" : ""}`} transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse className="disc" cx="0" cy="-34" rx="118" ry="9" />
      <g className="prop"><ellipse cx="0" cy="-34" rx="118" ry="9" /></g>
      <path className="fill" d="M-20 4h40v8h-40z" />
      <path className="fill" d="M-16 -26h32v30h-32z" />
      <ellipse className="fill" cx="0" cy="-26" rx="16" ry="4" />
      <path d="M-16 -16h32M-16 -8h32" className="fine" />
      <path d="M0 -30v-6" />
      <ellipse className="fill" cx="0" cy="-36" rx="7" ry="2.4" />
    </g>
  );
}

export default function ModuleScene() {
  return (
    <section className="ms pin" data-p="pin" aria-labelledby="ms-h">
      <div className="pin-in">
        <div className="wrap ms-grid">
          <div className="ms-copy">
            <h3 id="ms-h" className="h3">One box. Bolt it under. Fly.</h3>
            <ol className="ms-steps">
              {STEPS.map((s, i) => (
                <li key={s.h} style={{ ["--i" as string]: i }}>
                  <span className="n">0{i + 1}</span>
                  <div><b>{s.h}</b><p>{s.p}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div className="ms-art">
            <svg viewBox="0 0 1000 700" role="img" aria-label="Line drawing: the Stride VPS module mounts under a drone and its downward cameras look at the ground">
              <defs>
                <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#e85d2f" stopOpacity=".35" />
                  <stop offset="1" stopColor="#e85d2f" stopOpacity=".04" />
                </linearGradient>
                <linearGradient id="alu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#eceef0" />
                  <stop offset="1" stopColor="#b4b9bf" />
                </linearGradient>
              </defs>
              <Ground />
              <g className="ms-cone">
                <path d="M462 352L250 640A250 34 0 0 0 750 640L538 352Z" fill="url(#cone)" />
                <ellipse cx="500" cy="640" rx="250" ry="34" className="foot" />
                <g className="feat">
                  {[[380, 632], [430, 652], [520, 628], [600, 648], [655, 634], [470, 618], [560, 660]].map(([x, y], i) => (
                    <rect key={i} x={x - 3} y={y - 3} width="6" height="6" style={{ animationDelay: `${i * 0.25}s` }} />
                  ))}
                </g>
              </g>

              {/* drone: quad frame in the CAD line style (rear arms lighter for depth) */}
              <g className="ms-drone">
                <g className="far">
                  <path d="M408 250L268 226M408 258L268 234" />
                  <path d="M592 250L732 226M592 258L732 234" />
                </g>
                <Rotor x={262} y={226} far />
                <Rotor x={738} y={226} far />
                <path d="M392 244L150 222M392 256L150 236" />
                <path d="M608 244L850 222M608 256L850 236" />
                <Rotor x={150} y={222} />
                <Rotor x={850} y={222} />
                {/* landing gear (behind the plates) */}
                <path d="M432 272L392 404M446 272L406 404M568 272L608 404M554 272L594 404" />
                <path className="fill" d="M336 404h126a7 7 0 0 1 0 14H336a7 7 0 0 1 0-14zM538 404h126a7 7 0 0 1 0 14H538a7 7 0 0 1 0-14z" />
                {/* stacked plates + standoffs */}
                <path className="fill" d="M376 232h248l-10 10H386z" />
                <path className="fill" d="M386 242h228v6H386z" />
                <path d="M398 248v18M432 248v18M568 248v18M602 248v18" />
                <path className="fill" d="M380 266h240v8H380z" />
                <path className="fine" d="M412 270h10M578 270h10M494 270h12" />
                {/* battery with strap */}
                <rect className="fill" x="426" y="198" width="148" height="34" rx="4" />
                <path className="fine" d="M426 210h148M470 198v34M530 198v34" />
                {/* GNSS mast + puck (the signal that gets jammed) */}
                <path d="M500 198v-40" />
                <ellipse className="fill" cx="500" cy="154" rx="20" ry="6" />
                <path className="fill" d="M480 154v-8a20 6 0 0 1 40 0v8" />
                <ellipse className="fill" cx="500" cy="146" rx="20" ry="6" />
              </g>

              {/* Stride VPS module, drawn from the product render: stepped grey housing,
                  black base with mounting ears, three lenses and an oval port underneath */}
              <g className="ms-mod">
                <path className="ear" d="M398 278h22v8h-22zM580 278h22v8h-22z" />
                <circle className="hole" cx="404" cy="282" r="1.8" /><circle className="hole" cx="596" cy="282" r="1.8" />
                <path className="housing" d="M418 322V290q0-6 6-6h118l18 16h22v22z" />
                <path className="hl" d="M424 288h116" />
                <path className="vent" d="M440 300v12M445 300v12M450 300v12M455 300v12M460 300v12M465 300v12M470 300v12M475 300v12M480 300v12M485 300v12" />
                <g className="logo"><path d="M556 306l7-4v3l-7 4zM556 312l7-4v3l-7 4z" /><text x="566" y="312">Stride</text></g>
                <path className="base" d="M410 320h180v18q0 4-4 4H414q-4 0-4-4z" />
                <path className="seam" d="M410 324h180" />
                <path className="under" d="M414 342h172l-10 12H424z" />
                {[446, 500, 566].map((x) => (
                  <g key={x}><ellipse className="lens" cx={x - (x - 500) * 0.06} cy="348" rx="7" ry="2.6" /><ellipse className="lens-r" cx={x - (x - 500) * 0.06} cy="348" rx="3.4" ry="1.2" /></g>
                ))}
                <rect className="port" x="529" y="345.5" width="16" height="5" rx="2.5" />
              </g>

              <g className="ms-br">
                <path d="M398 270v-12h12M602 270v-12h-12M398 362v12h12M602 362v12h-12" />
              </g>
              {CALLOUTS.map((c, i) => (
                <g key={c.k} className="ms-call" style={{ ["--i" as string]: i }}>
                  <circle cx={c.x} cy={c.y} r="3" />
                  <path d={`M${c.x} ${c.y}L${c.lx} ${c.ly}H${c.lx > 500 ? c.lx + 90 : c.lx - 90}`} />
                  <text x={c.lx > 500 ? c.lx + 4 : c.lx - 4} y={c.ly - 8} textAnchor={c.lx > 500 ? "start" : "end"}>{c.k}</text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
