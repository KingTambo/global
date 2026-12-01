export function normalizeSiteUrl(url: string): string {
  return url.replace(/\/$/, "");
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
  return resolveSiteUrl() ?? "http://localhost:3000";
}

export const SITE = {
  name: "Semi-Private Metasearch",
  tagline: "Scheduled semi-private, by the seat.",
  get url() {
    return getSiteUrl();
  },
} as const;

/** Homepage nav — used only on `/`. */
export const LANDING_NAV_ITEMS: readonly { label: string; href: string }[] = [];

export const LANDING_FOOTER_TAGLINE =
  "Compare scheduled US semi-private flights by the seat.";

export const LANDING_FOOTER_DISCLAIMER =
  "Semi-Private Metasearch helps you compare scheduled by-the-seat flights from carriers like JSX, Aero, Tradewind, Blade, and Surf Air. Not whole-aircraft charters.";
