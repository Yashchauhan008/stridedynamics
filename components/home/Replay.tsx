import GroundFeed from "@/components/home/GroundFeed";

/**
 * Flight-test player, Delian dashboard style: camera feed with tracked features,
 * route map, telemetry strips with a shared playhead. One 16 s loop, all CSS-synced,
 * starts when scrolled into view (.in).
 * When real footage exists (MEDIA.flightDemo) it plays instead — data burned into the video.
 */
const ROUTE = "M70 270C120 120 260 50 390 90S560 230 500 280S270 300 80 272";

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
        <span>STRIDE · MISSION REPLAY</span>
        <span className="rp-ph"><i />GNSS <span className="sw"><b className="on">ON</b><b className="off">OFF</b></span></span>
        <span className="dim">ANIMATION · REAL FOOTAGE COMING</span>
      </div>
      <div className="rp-body">
        <div className="rp-cam">
          <div className="lens"><GroundFeed density={120} /></div>
          <p className="mono">DOWN CAM · FEATURES</p>
        </div>
        <div className="rp-map">
          <svg viewBox="0 0 600 340" aria-label="Route map: the drone flies its loop, GNSS is cut a third of the way, the vision track carries on to the landing mark">
            <g className="grid">
              {Array.from({ length: 13 }, (_, i) => <path key={"v" + i} d={`M${i * 50} 0V340`} />)}
              {Array.from({ length: 8 }, (_, i) => <path key={"h" + i} d={`M0 ${i * 50}H600`} />)}
            </g>
            <path d="M130 90l60-30 70 20-10 60-80 10z M380 160l70-20 40 50-50 40-60-20z" className="zone" />
            <path d={ROUTE} className="plan" />
            <path d={ROUTE} pathLength={1} className="vps" />
            <path d={ROUTE} pathLength={1} className="gnss" />
            <g className="cut" style={{ offsetPath: `path("${ROUTE}")` }}>
              <circle r="7" /><text x="12" y="-10">GNSS CUT</text>
            </g>
            <rect x="62" y="262" width="16" height="16" className="home" />
            <text x="58" y="300" className="lab">HOME · ON MARK</text>
            <g className="uav" style={{ offsetPath: `path("${ROUTE}")` }}><circle r="5" /><circle r="11" className="halo" /></g>
          </svg>
          <div className="legend mono"><span className="v">VPS TRACK</span><span className="g">GNSS TRACK</span></div>
        </div>
      </div>
      <div className="rp-tele">
        <div className="row"><span className="mono">GNSS FIX</span><svg viewBox="0 0 600 30" preserveAspectRatio="none"><path d="M0 6H210V26H600" className="g" /></svg></div>
        <div className="row"><span className="mono">VPS POSITION</span><svg viewBox="0 0 600 30" preserveAspectRatio="none"><path d="M0 8C40 6 80 10 120 8S200 6 260 9 380 7 440 8 560 9 600 8" className="v" /></svg></div>
        <div className="row"><span className="mono">ALTITUDE</span><svg viewBox="0 0 600 30" preserveAspectRatio="none"><path d="M0 28C30 28 40 10 80 10S500 12 540 12 580 28 600 28" className="a" /></svg></div>
        <div className="head" />
      </div>
    </div>
  );
}
