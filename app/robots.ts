import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const sharedDisallow = ["/api/"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: sharedDisallow,
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: sharedDisallow,
      },
      {
        userAgent: "Bingbot",
        allow: "/",
        disallow: sharedDisallow,
      },
      {
        userAgent: "OAI-SearchBot",
        allow: "/",
        disallow: sharedDisallow,
      },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
