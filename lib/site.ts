/** Canonical production origin for vovavoyage.com (www preferred). */
export const CANONICAL_PRODUCTION_ORIGIN = "https://www.vovavoyage.com";

const APEX_HOST = "vovavoyage.com";
const WWW_HOST = "www.vovavoyage.com";

/** Map apex vovavoyage.com to www for all public SEO/metadata URLs. */
export function normalizeSiteUrl(url: string): string {
  const trimmed = url.replace(/\/$/, "");
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname === APEX_HOST) {
      parsed.protocol = "https:";
      parsed.hostname = WWW_HOST;
      parsed.port = "";
      return parsed.origin;
    }
    return trimmed;
  } catch {
    return trimmed;
  }
}

export function resolveSiteUrl(): string | undefined {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (configured) return normalizeSiteUrl(configured);

  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL?.replace(
    /\/$/,
    "",
  );
  if (vercelProduction) return normalizeSiteUrl(`https://${vercelProduction}`);

  const vercelUrl = process.env.VERCEL_URL?.replace(/\/$/, "");
  if (vercelUrl) return normalizeSiteUrl(`https://${vercelUrl}`);

  return undefined;
}

export function getSiteUrl(): string {
  const resolved = resolveSiteUrl();
  if (resolved) return resolved;
  if (process.env.NODE_ENV === "development") return "http://localhost:3000";
  throw new Error("NEXT_PUBLIC_SITE_URL must be set in production");
}

export const SITE = {
  name: "Vova Voyage",
  tagline: "Business & First class price alerts.",
  get url() {
    return getSiteUrl();
  },
} as const;

/** Default nav for legal/utility pages. */
export const NAV_ITEMS = [
  { label: "Search", href: "/home" },
] as const;

/** Homepage nav — used only on `/`. */
export const LANDING_NAV_ITEMS = [
  { label: "Search", href: "/#search" },
  { label: "Price Alerts", href: "/#price-alerts" },
] as const;

export const LANDING_FOOTER_TAGLINE =
  "Track Business and First class fares across airlines and booking sites.";

export const LANDING_FOOTER_DISCLAIMER =
  "Vova Voyage compares Business and First class offers from third-party airlines and booking sites. Bookings are completed on the partner site you choose.";

export const FOOTER_TAGLINE = "Business & First class price alerts.";

export const FOOTER_DISCLAIMER =
  "Vova Voyage compares Business and First class offers from third-party airlines and booking sites. Bookings are completed on the partner site you choose.";
