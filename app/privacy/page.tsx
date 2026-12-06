import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { SITE, pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta("/privacy", "Privacy policy", "How Stride Dynamics handles information you share through this website.");
const DESC = "How Stride Dynamics handles information you share through this website.";

// TODO: have this reviewed by counsel before launch.
export default function Privacy() {
  return (
    <>
    <JsonLd path="/privacy" name="Privacy policy" description={DESC} type="WebPage" />
    <section className="phero">
      <div className="wrap legal">
        <h1 className="h2">Privacy policy</h1>
        <p style={{ color: "var(--mut)" }}>Last updated: December 2026</p>
        <h2>Who we are</h2>
        <p>This website is operated by {SITE.legalName}, Rajkot, Gujarat, India (&ldquo;Stride&rdquo;, &ldquo;we&rdquo;).</p>
        <h2>What we collect</h2>
        <ul>
          <li>Information you choose to send us: when you use a form on this site, your email app opens and you send the message yourself. We receive your name, organisation, email address and message.</li>
          <li>Basic technical logs kept by our hosting provider (such as IP address and pages requested) to keep the site secure and running.</li>
        </ul>
        <p>We do not use advertising cookies or sell personal information.</p>
        <h2>How we use it</h2>
        <p>Only to reply to you, to discuss our products, integrations, partnerships or job applications, and to meet legal obligations.</p>
        <h2>How long we keep it</h2>
        <p>Enquiries are kept as long as needed for the conversation and any resulting business relationship. Job applications are kept for up to 12 months unless you ask us to delete them sooner.</p>
        <h2>Your rights</h2>
        <p>You can ask to see, correct or delete the information we hold about you, in line with India&apos;s Digital Personal Data Protection Act, 2023. Write to <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
        <h2>Changes</h2>
        <p>We will update this page if our practices change.</p>
      </div>
    </section>
    </>
  );
}
