import type { MetadataRoute } from "next";
import { SITE_URL, ROUTES } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((r) => ({
    url: `${SITE_URL}${r === "/" ? "/" : r}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: r === "/" ? 1 : r.startsWith("/privacy") || r.startsWith("/terms") ? 0.2 : 0.7,
  }));
}
