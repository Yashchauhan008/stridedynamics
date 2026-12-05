import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { SITE, pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta("/terms", "Terms of use", "Terms for using the Stride Dynamics website.");
const DESC = "Terms for using the Stride Dynamics website.";

// TODO: have this reviewed by counsel before launch.
export default function Terms() {
  return (
    <>
    <JsonLd path="/terms" name="Terms of use" description={DESC} type="WebPage" />
    <section className="phero">
      <div className="wrap legal">
        <h1 className="h2">Terms of use</h1>
        <p style={{ color: "var(--mut)" }}>Last updated: December 2026</p>
        <h2>Using this site</h2>
        <p>This website is provided by {SITE.legalName} for information about our company and products. By using it you agree to these terms.</p>
        <h2>Product information</h2>
        <p>Specifications, availability and status tags may change. Nothing on this site is an offer to sell; quotes and datasheets are provided on request and govern any purchase.</p>
        <h2>Intellectual property</h2>
        <p>All content, including text, images, designs, logos and product names, belongs to {SITE.legalName} unless stated otherwise. Do not reuse it without written permission.</p>
        <h2>Export and use</h2>
        <p>Our products may be subject to Indian and international export controls. Purchasers are responsible for lawful use and any required approvals.</p>
        <h2>Liability</h2>
        <p>The site is provided &ldquo;as is&rdquo;. To the extent permitted by law, we are not liable for losses arising from its use.</p>
        <h2>Governing law</h2>
        <p>These terms are governed by the laws of India. Courts in Rajkot, Gujarat have jurisdiction.</p>
        <h2>Contact</h2>
        <p><a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
      </div>
    </section>
    </>
  );
}
