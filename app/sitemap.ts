import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "/metasearch", "/alerts", "/flights", "/privacy-policy", "/terms"];

  return staticPaths.map((path) => ({
    url: `${SITE.url}${path}`,
    lastModified:
      path === "" || path === "/metasearch" || path === "/flights" ? new Date() : undefined,
    changeFrequency:
      path === "" || path === "/metasearch" || path === "/flights" ? "weekly" : "yearly",
    priority: path === "" ? 1 : path === "/metasearch" || path === "/flights" ? 0.9 : 0.3,
  }));
}
