"use client";

import { useState, type FormEvent } from "react";
import { SITE } from "@/lib/site";

/** "Will it fit my drone?" — four answers, opens a pre-filled email to engineering. */
export default function FitCheck() {
  const [sent, setSent] = useState(false);
  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = `Airframe: ${f.get("airframe")}\nAll-up weight (kg): ${f.get("auw")}\nAutopilot: ${f.get("autopilot")}\nEmail: ${f.get("email")}\n\nPlease confirm whether Stride VPS fits this drone.`;
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent("Fit check: " + f.get("airframe"))}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }
  return (
    <form className="form" onSubmit={send} id="fit">
      <p className="label"><b>Free</b>Fit check</p>
      <h3>Will it fit my drone?</h3>
      <p>Four answers. An engineer replies within 24 hours.</p>
      <div className="fields">
        <div className="fld">
          <label htmlFor="airframe">Airframe</label>
          <select id="airframe" name="airframe" defaultValue="Quadcopter">
            {["Quadcopter", "Hexacopter", "Octocopter", "Fixed-wing", "Hybrid VTOL", "FPV", "Other"].map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>
        <div className="fld"><label htmlFor="auw">All-up weight (kg)</label><input id="auw" name="auw" inputMode="decimal" required placeholder="e.g. 4.5" /></div>
        <div className="fld">
          <label htmlFor="autopilot">Autopilot</label>
          <select id="autopilot" name="autopilot" defaultValue="ArduPilot">
            {["ArduPilot", "PX4", "Other / not sure"].map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>
        <div className="fld"><label htmlFor="fe">Email</label><input id="fe" name="email" type="email" required placeholder="you@company.com" /></div>
      </div>
      <button className="btn btn-or" type="submit">Check my drone <span className="ar">→</span></button>
      {sent && <p className="ok" role="status">Your email app should have opened with the details. If not, write to {SITE.email}.</p>}
    </form>
  );
}
