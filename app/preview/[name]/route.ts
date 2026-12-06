import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Serves the standalone HTML demos in /demos so the landing page can embed them for the
 * client's "Preview options" panel (components/preview). Built at build time.
 * - "../public/…" asset paths are rewritten to site-root paths.
 * - Hero demos keep their own nav bar (the site's nav hides over them).
 * - An embed script is injected: the demo's own page can't scroll; wheel goes to the parent
 *   page, and in mount mode the parent's scroll progress drives the demo's scroll.
 */
const DEMOS = ["hero-dark", "hero-hud", "hero-mission", "hero-3d", "mount-1", "mount-2", "mount-3", "mount-4"] as const;

export async function generateStaticParams() {
  return DEMOS.map((name) => ({ name }));
}

const EMBED = `<style>
html.pv-embed { overflow: hidden !important; scrollbar-width: none; }
html.pv-embed::-webkit-scrollbar { display: none; }
</style>
<script>
(() => {
  const kind = new URLSearchParams(location.search).get("embed");
  if (!kind || window === window.parent) return;
  const root = document.documentElement;
  root.classList.add("pv-embed", "pv-" + kind);
  const send = (m) => window.parent.postMessage(Object.assign({ pv: 1 }, m), location.origin);
  // the parent page owns scrolling
  addEventListener("wheel", (e) => { e.preventDefault(); send({ t: "wheel", dy: e.deltaY * (e.deltaMode === 1 ? 16 : 1) }); }, { passive: false });
  // in-page anchors ("See it fly") scroll the parent past this embed instead
  addEventListener("click", (e) => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); send({ t: "next" }); } });
  // mount demos: parent scroll progress (0..1) → this page's scroll position
  addEventListener("message", (e) => {
    if (e.origin !== location.origin || !e.data || e.data.pv !== 1 || e.data.t !== "p") return;
    const pin = document.querySelector('[data-p="pin"]');
    let a = 0, b = root.scrollHeight - innerHeight;
    if (pin) { a = pin.getBoundingClientRect().top + scrollY; b = a + pin.offsetHeight - innerHeight; }
    scrollTo(0, a + (b - a) * e.data.p);
  });
})();
</script>`;

export async function GET(_req: Request, { params }: RouteContext<"/preview/[name]">) {
  const { name } = await params;
  if (!(DEMOS as readonly string[]).includes(name)) return new Response("Not found", { status: 404 });
  let html = await readFile(path.join(process.cwd(), "demos", `${name}.html`), "utf8");
  html = html.replaceAll("../public/", "/").replace("</head>", `${EMBED}\n</head>`);
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
