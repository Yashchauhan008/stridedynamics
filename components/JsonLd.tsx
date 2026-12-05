import { SITE, SITE_URL } from "@/lib/site";

type Props = {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  /** Extra breadcrumb parents between Home and this page, e.g. Products. */
  parents?: { name: string; path: string }[];
  /** Extra schema.org nodes (Product, JobPosting...). */
  extra?: object[];
};

/** WebPage + BreadcrumbList (+ extras) for an inner page. Home has its own graph in app/page.tsx. */
export default function JsonLd({ path, name, description, type = "WebPage", parents = [], extra = [] }: Props) {
  const url = `${SITE_URL}${path}`;
  const crumbs = [{ name: "Home", path: "/" }, ...parents, { name, path }];
  const graph = [
    { "@type": type, "@id": `${url}#page`, url, name: `${name} | ${SITE.name}`, description, inLanguage: "en", isPartOf: { "@id": `${SITE_URL}/#website` }, about: { "@id": `${SITE_URL}/#org` }, breadcrumb: { "@id": `${url}#crumbs` } },
    { "@type": "BreadcrumbList", "@id": `${url}#crumbs`, itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE_URL}${c.path}` })) },
    ...extra,
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") }} />;
}
