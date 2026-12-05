/**
 * GNSS-cut comparison. Two identical drones fly the same route; at the cut,
 * the one on satellites alone drifts off and misses the mark, the one with Stride VPS
 * stays on route and lands on it. One 16 s loop, CSS-only, starts when scrolled into view (.in).
 * When real footage exists (MEDIA.flightDemo) it plays instead.
 */
const SEG1 = "M40 215C60 110 100 60 150 60"; // shared: GNSS on
const OK = "C200 60 240 100 250 195"; // VPS: stays on the planned route
const BAD = "C200 60 250 45 288 22"; // GNSS-only: drifts away

function Panel({ good }: { good: boolean }) {
  const post = good ? OK : BAD;
  const rest = `M150 60${post}`;
  return (
    <div className={`rp-pan ${good ? "good" : "bad"}`}>
      <p className="rp-title mono">{good ? "WITH STRIDE VPS" : "SATELLITES ONLY"}</p>
      <svg viewBox="0 0 300 250" role="img" aria-label={good ? "With Stride VPS the drone stays on its route after GNSS is cut and lands on the mark" : "Without Stride the drone drifts off its route after GNSS is cut and misses the mark"}>
        <path d={`${SEG1}${OK}`} className="plan" />
        <g className="mark"><circle cx="250" cy="195" r="14" /><circle cx="250" cy="195" r="7" /><circle cx="250" cy="195" r="2" className="c" /></g>
        <text x="250" y="226" className="lab">MARK</text>
        <rect x="33" y="208" width="14" height="14" className="home" />
        <text x="40" y="240" className="lab">START</text>

        <path d={SEG1} pathLength={1} className="t1" />
        <path d={rest} pathLength={1} className="t2" />

        <g className="cut"><circle cx="150" cy="60" r="6" /><text x="150" y="44">GNSS CUT</text></g>

        <g className="dot a" style={{ offsetPath: `path("${SEG1}")` }}><circle r="4.5" /></g>
        <g className="dot b" style={{ offsetPath: `path("${rest}")` }}>
          {good ? <circle r="10" className="halo" /> : <circle r="10" className="cone" />}
          <circle r="4.5" />
        </g>
      </svg>
      <p className="rp-res mono">{good ? "✓ LANDED ON MARK" : "✕ OFF ROUTE · MARK MISSED"}</p>
    </div>
  );
}

export default function Replay({ video, poster }: { video: string | null; poster: string }) {
  if (video) {
    return (
      <div className="rp rp-video">
        <video src={video} poster={poster} controls playsInline preload="metadata" />
        <span className="rp-tag mono">FLIGHT TEST · UNEDITED</span>
      </div>
    );
  }
  return (
    <div className="rp" data-in>
      <div className="rp-head mono">
        <span>SAME ROUTE · SAME DRONE · GNSS SWITCHED OFF MID-FLIGHT</span>
        <span className="rp-ph">GNSS <span className="sw"><b className="on">ON</b><b className="off">OFF</b></span></span>
      </div>
      <div className="rp-body">
        <Panel good={false} />
        <Panel good />
      </div>
      <div className="rp-key mono"><span className="p">PLANNED ROUTE</span><span className="v">FLOWN PATH</span></div>
    </div>
  );
}
