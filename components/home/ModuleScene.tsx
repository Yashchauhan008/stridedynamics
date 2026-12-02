/**
 * Pinned scroll scene (Sightec line-art drone + Delian "module snaps on, camera cone opens").
 * Driven by --q (= scroll progress through the pinned section; 1 on small screens).
 */
const STEPS = [
  { h: "All-in-one", p: "Cameras, edge computer, precision IMU and barometer in one module." },
  { h: "Plug and play", p: "Wire it to the flight controller, set a few params, fly." },
  { h: "On board", p: "Every calculation runs on the module. Nothing to jam." },
  { h: "Backs up GNSS", p: "Takes over the moment satellites go quiet or lie." },
];

const CALLOUTS = [
  { k: "CAMERAS", x: 560, y: 350, lx: 760, ly: 470 },
  { k: "EDGE COMPUTE", x: 545, y: 318, lx: 760, ly: 410 },
  { k: "IMU", x: 470, y: 322, lx: 240, ly: 470 },
  { k: "BAROMETER", x: 448, y: 312, lx: 240, ly: 410 },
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

export default function ModuleScene() {
  return (
    <section className="ms pin" data-p="pin" aria-labelledby="ms-h">
      <div className="pin-in">
        <div className="wrap ms-grid">
          <div className="ms-copy">
            <p className="label"><b>02.2</b>The module</p>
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
              </defs>
              <Ground />
              <g className="ms-cone">
                <path d="M470 360L250 640A250 34 0 0 0 750 640L530 360Z" fill="url(#cone)" />
                <ellipse cx="500" cy="640" rx="250" ry="34" className="foot" />
                <g className="feat">
                  {[[380, 632], [430, 652], [520, 628], [600, 648], [655, 634], [470, 618], [560, 660]].map(([x, y], i) => (
                    <rect key={i} x={x - 3} y={y - 3} width="6" height="6" style={{ animationDelay: `${i * 0.25}s` }} />
                  ))}
                </g>
              </g>
              <g className="ms-drone">
                <g className="prop l"><ellipse cx="190" cy="206" rx="130" ry="9" /></g>
                <g className="prop r"><ellipse cx="810" cy="206" rx="130" ry="9" /></g>
                <path d="M182 214h16v22h-16zM802 214h16v22h-16z" />
                <path d="M198 230L410 262M802 230L590 262" />
                <path d="M410 250h180l14 46H396z" />
                <path d="M440 250l18-34h84l18 34" />
                <path d="M470 232h60" />
                <path d="M420 296L380 410M580 296L620 410M340 410h80M580 410h80" />
              </g>
              <g className="ms-mod">
                <path className="top" d="M420 296h160l-10 -10H430z" />
                <rect className="box" x="420" y="296" width="160" height="54" rx="3" />
                <path className="vent" d="M436 306v14M444 306v14M452 306v14M460 306v14" />
                {[480, 520, 560].map((x) => (
                  <g key={x}><circle className="lens" cx={x} cy="350" r="9" /><circle className="lens-r" cx={x} cy="350" r="4" /></g>
                ))}
              </g>
              <g className="ms-br">
                <path d="M404 292v-14h14M596 292v-14h-14M404 366v14h14M596 366v14h-14" />
              </g>
              {CALLOUTS.map((c, i) => (
                <g key={c.k} className="ms-call" style={{ ["--i" as string]: i }}>
                  <circle cx={c.x} cy={c.y} r="3" />
                  <path d={`M${c.x} ${c.y}L${c.lx} ${c.ly}H${c.lx > 500 ? c.lx + 90 : c.lx - 90}`} />
                  <text x={c.lx > 500 ? c.lx + 4 : c.lx - 4} y={c.ly - 8} textAnchor={c.lx > 500 ? "start" : "end"}>{c.k}</text>
                </g>
              ))}
            </svg>
            <span className="ms-tag mono">STRIDE VPS · ALL-IN-ONE</span>
          </div>
        </div>
      </div>
    </section>
  );
}
