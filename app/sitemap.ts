import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "/home", "/alerts", "/privacy-policy", "/terms"];

  return staticPaths.map((path) => ({
    url: `${SITE.url}${path}`,
    lastModified: path === "" || path === "/home" ? new Date() : undefined,
    changeFrequency: path === "" || path === "/home" ? "weekly" : "yearly",
    priority: path === "" ? 1 : path === "/home" ? 0.9 : 0.3,
  }));
}
