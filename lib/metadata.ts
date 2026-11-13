import type { Metadata } from "next";
import { SITE } from "./site";

export function createMetadata({
  title,
  description,
  path = "",
}: {
  title: string;
  description: string;
  path?: string;
}): Metadata {
  const url = `${SITE.url}${path}`;
  const fullTitle = path
    ? `${title} | ${SITE.name}`
    : `${SITE.name} | Business & First class price alerts`;

  return {
    title: path ? title : undefined,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE.name,
      title: fullTitle,
      description,
      url,
    },
    twitter: {
      card: "summary",
      title: fullTitle,
      description,
    },
  };
}
