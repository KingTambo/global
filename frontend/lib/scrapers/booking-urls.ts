import type { SearchParams } from "@/lib/scrapers/types";

/**
 * Confirmed JSX airTRFX city slugs (pages that exist on flights.jsx.com).
 * Only these are used in city-pair deep links.
 */
const JSX_CITY_SLUG: Record<string, string> = {
  DAL: "dallas",
  HOU: "houston",
  LAS: "las-vegas",
  BUR: "burbank",
  SNA: "orange-county",
  LAX: "los-angeles",
  SMO: "santa-monica",
  OAK: "oakland",
  SCF: "scottsdale",
  APA: "denver",
  BED: "boston",
  OPF: "miami",
  HPN: "westchester-county",
  CLD: "carlsbad",
  RNO: "reno",
  CSL: "cabo-san-lucas",
  FLL: "fort-lauderdale",
  AUS: "austin",
  CCR: "concord",
  DSI: "destin",
  GUC: "gunnison",
  HOB: "hobbs",
  MRY: "monterey",
  APC: "napa",
  APF: "naples",
  TEB: "new-york",
  SLC: "salt-lake-city",
  SAF: "santa-fe",
  TSM: "taos",
  PBI: "west-palm-beach",
};

function jsxSlug(code: string) {
  return JSX_CITY_SLUG[code.toUpperCase()] ?? null;
}

/** Prefills JSX From/To when a real city-pair (or origin) page exists. */
export function jsxBookingUrl(params: SearchParams) {
  const from = jsxSlug(params.from);
  const to = jsxSlug(params.to);
  const qs = new URLSearchParams({
    adults: String(params.passengers),
    children: "0",
    infants: "0",
  });
  if (params.date) qs.set("departuredate1", params.date);

  if (from && to) {
    return `https://flights.jsx.com/en/flights-from-${from}-to-${to}?${qs.toString()}`;
  }
  if (from) {
    return `https://flights.jsx.com/en/flights-from-${from}?${qs.toString()}`;
  }
  if (to) {
    return `https://flights.jsx.com/en/flights-to-${to}?${qs.toString()}`;
  }
  return `https://flights.jsx.com/en/flights?${qs.toString()}`;
}

/**
 * Prefills Aero origin/destination when both codes are in Aero’s network
 * (e.g. VNY→ASE). Invalid codes leave the form blank on aero.com.
 */
export function aeroBookingUrl(params: SearchParams) {
  const qs = new URLSearchParams({
    origin: params.from.toUpperCase(),
    destination: params.to.toUpperCase(),
    adults: String(params.passengers),
    infants: "0",
    type: "oneway",
    petInSeat: "0",
    petUnderSeat: "0",
    serviceAnimal: "0",
    preventBookingFlowReset: "true",
    bookingType: "scheduled",
  });
  return `https://aero.com/flights?${qs.toString()}`;
}

/** Videcom date token: 15DEC26 */
function tradewindDepartToken(isoDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return null;
  const months = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];
  const day = match[3];
  const month = months[Number(match[2]) - 1];
  const year = match[1].slice(2);
  if (!month) return null;
  return `${day}${month}${year}`;
}

/**
 * Runs Tradewind’s one-way search with origin/destination/date prefilled
 * and lands on the flight-select step (not the empty multi-city form).
 */
export function tradewindBookingUrl(params: SearchParams) {
  const qs = new URLSearchParams({
    orig: params.from.toUpperCase(),
    dest: params.to.toUpperCase(),
    adults: String(params.passengers),
    lang: "en",
  });
  const departs = tradewindDepartToken(params.date);
  if (departs) qs.set("departs", departs);
  return `https://booking.flytradewind.com/VARS/Public/CustomerPanels/requirements.aspx?${qs.toString()}`;
}
