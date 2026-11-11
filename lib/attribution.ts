const STORAGE_KEY = "vv_attribution";

export type TrafficSource =
  | "direct"
  | "organic"
  | "paid"
  | "referral"
  | "social"
  | "unknown";

export interface StoredAttribution {
  landingPage: string;
  referrer: string;
  utm: Record<string, string>;
  trafficSource: TrafficSource;
  capturedAt: string;
}

function classifyTrafficSource(
  referrer: string,
  utm: Record<string, string>,
): TrafficSource {
  if (utm.gclid || utm.utm_medium === "cpc" || utm.utm_medium === "paid") {
    return "paid";
  }
  if (utm.utm_source || utm.utm_campaign) {
    return "paid";
  }
  if (!referrer) return "direct";

  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (
      host.includes("google.") ||
      host.includes("bing.") ||
      host.includes("duckduckgo.")
    ) {
      return "organic";
    }
    if (
      host.includes("facebook.") ||
      host.includes("instagram.") ||
      host.includes("twitter.") ||
      host.includes("linkedin.") ||
      host.includes("tiktok.")
    ) {
      return "social";
    }
    return "referral";
  } catch {
    return "unknown";
  }
}

export function captureAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    if (sessionStorage.getItem(STORAGE_KEY)) return;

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

    const referrer = document.referrer || "";
    const payload: StoredAttribution = {
      landingPage: window.location.pathname + window.location.search,
      referrer,
      utm,
      trafficSource: classifyTrafficSource(referrer, utm),
      capturedAt: new Date().toISOString(),
    };

    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* storage unavailable */
  }
}

export function getStoredAttribution(): StoredAttribution | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredAttribution;
  } catch {
    return null;
  }
}
