/**
 * Flight video slot. Renders the real file when MEDIA has a path;
 * until then shows the poster with an honest "footage coming" state (no fake readouts).
 */
export default function VideoFrame({ src, poster, tag, caption, right }: { src: string | null; poster?: string; tag: string; caption?: string; right?: string }) {
  return (
    <div className="vframe">
      {src ? (
        <video src={src} poster={poster} controls playsInline preload="metadata" />
      ) : (
        <>
          <div className="still" />
          <div className="shade" />
          <div className="soon" aria-label="Flight footage coming soon">
            <div className="play" />
            <p>Real flight footage · coming soon</p>
          </div>
        </>
      )}
      <span className="tag">{tag}</span>
      {!src && caption && (
        <div className="cap">
          <b>{caption}</b>
          {right && <span className="mono" style={{ fontSize: 12, letterSpacing: ".1em", color: "#c8ced6" }}>{right}</span>}
        </div>
      )}
    </div>
  );
}
