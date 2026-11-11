import { getStoredAttribution } from "./attribution";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    __vvAnalyticsLoaded?: boolean;
  }
}

const GA_ID = "G-E6BLLGVC3B";
const ADS_ID = "AW-18472319378";

export function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem("cookie-consent") === "accepted";
  } catch {
    return false;
  }
}

export function loadAnalyticsScripts() {
  if (typeof window === "undefined" || window.__vvAnalyticsLoaded) return;
  window.__vvAnalyticsLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer!.push(args);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID);
  window.gtag("config", ADS_ID);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}

export function trackEvent(
  event: string,
  params?: Record<string, string | number | boolean>,
) {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) return;
  try {
    window.gtag?.("event", event, params || {});
  } catch {
    /* analytics should never block UX */
  }
}

function getTrafficSourceParam(): Record<string, string> {
  const stored = getStoredAttribution();
  if (!stored?.trafficSource) return {};
  return { traffic_source: stored.trafficSource };
}

export function trackCtaClicked(label: string, location: string) {
  trackEvent("cta_clicked", { label, location });
}

export function trackSearchStarted(
  source: string,
  params: {
    originCode: string;
    destinationCode: string;
    tripType: string;
    passengers: number;
  },
) {
  trackEvent("search_started", {
    source,
    origin_code: params.originCode,
    destination_code: params.destinationCode,
    trip_type: params.tripType,
    passengers: params.passengers,
    ...getTrafficSourceParam(),
  });
}

export function trackSearchResultsViewed(params: {
  originCode: string;
  destinationCode: string;
  resultCount: number;
  inventorySource: string;
}) {
  trackEvent("search_results_viewed", {
    origin_code: params.originCode,
    destination_code: params.destinationCode,
    result_count: params.resultCount,
    inventory_source: params.inventorySource,
    ...getTrafficSourceParam(),
  });
}

function getUtmParams(): Record<string, string> {
  const stored = getStoredAttribution();
  if (stored?.utm && Object.keys(stored.utm).length > 0) return stored.utm;

  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  for (const key of [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
    "gclid",
    "fbclid",
  ]) {
    const val = params.get(key);
    if (val) utm[key] = val;
  }
  return utm;
}

export function storeAttributionCookie() {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) return;
  try {
    const utm = getUtmParams();
    const stored = getStoredAttribution();
    const source =
      stored?.trafficSource ||
      utm.utm_source ||
      (utm.gclid ? "gads" : utm.fbclid ? "ig" : "");
    if (source) {
      document.cookie = `vv_src=${source}; max-age=${30 * 86400}; path=/; SameSite=Lax`;
    }
  } catch {
    /* ignore */
  }
}
