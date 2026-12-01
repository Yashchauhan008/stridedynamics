"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { CONTACT_TYPES, ROLES } from "@/lib/data";
import { SITE } from "@/lib/site";

/**
 * "Talk to engineering" form. Pre-fills from ?type=…&role=… (careers cards and
 * other CTAs link here). No backend yet: on submit it opens the visitor's mail
 * client with everything filled in, addressed to the right inbox.
 * TODO: swap `send()` for a form endpoint (Formspree / Resend route handler) when chosen.
 */
export default function ContactForm() {
  return (
    <Suspense fallback={<Form />}>
      <FromQuery />
    </Suspense>
  );
}

function FromQuery() {
  const q = useSearchParams();
  const t = (q.get("type") || "").toLowerCase();
  const role = q.get("role") || "";
  const match = t ? CONTACT_TYPES.find((c) => c.toLowerCase().includes(t)) : undefined;
  const type = role ? "Job seeker" : match ?? CONTACT_TYPES[0];
  return <Form key={`${type}|${role}`} initialType={type} initialRole={role} />;
}

function Form({ initialType = CONTACT_TYPES[0], initialRole = "" }: { initialType?: string; initialRole?: string }) {
  const [type, setType] = useState<string>(initialType);
  const [role, setRole] = useState(initialRole);
  const [sent, setSent] = useState(false);

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const subject = type === "Job seeker" && role ? `Application: ${role}` : `[${type}] Enquiry from ${f.get("org") || f.get("name")}`;
    const body = [
      `Name: ${f.get("name")}`,
      `Organisation: ${f.get("org") || "-"}`,
      `Email: ${f.get("email")}`,
      `Who: ${type}`,
      role ? `Role: ${role}` : "",
      f.get("link") ? `Profile: ${f.get("link")}` : "",
      "",
      String(f.get("message") || ""),
    ].filter((l) => l !== "").join("\n");
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  const job = type === "Job seeker";

  return (
    <form className="form" onSubmit={send}>
      <p className="label">Send to engineering</p>
      <h3>Tell us what you fly.</h3>
      <p>Airframe, autopilot and what you need. We route it to the right person.</p>
      <div className="fields">
        <div className="fld"><label htmlFor="name">Name</label><input id="name" name="name" required autoComplete="name" placeholder="Your name" /></div>
        <div className="fld"><label htmlFor="org">Organisation</label><input id="org" name="org" autoComplete="organization" placeholder="Company / unit" /></div>
        <div className="fld full"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" /></div>
        <div className="fld full">
          <label htmlFor="type">Who are you?</label>
          <select id="type" name="type" value={type} onChange={(e) => setType(e.target.value)}>
            {CONTACT_TYPES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        {job && (
          <>
            <div className="fld">
              <label htmlFor="role">Role</label>
              <select id="role" name="role" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="">Open application</option>
                {ROLES.map((r) => <option key={r.title}>{r.title}</option>)}
              </select>
            </div>
            <div className="fld"><label htmlFor="link">LinkedIn / GitHub</label><input id="link" name="link" type="url" placeholder="https://" /></div>
          </>
        )}
        <div className="fld full">
          <label htmlFor="message">{job ? "Something you built that worked" : "Message"}</label>
          <textarea id="message" name="message" required placeholder={job ? "Tell us in a few lines… (attach your resume to the email)" : "Your airframe, autopilot and what you need…"} />
        </div>
      </div>
      <button className="btn btn-or" type="submit">Send to engineering <span className="ar">→</span></button>
      {sent ? (
        <p className="ok" role="status">Your email app should have opened with the message ready. If it didn&apos;t, write to {SITE.email}.</p>
      ) : (
        <p className="note">An engineer replies within 24 hours.</p>
      )}
    </form>
  );
}
