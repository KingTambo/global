import type { AirportSelection } from "./types";

export type AirportRecord = [
  iata: string,
  name: string,
  city: string,
  country: string,
  countryCode: string,
  priority: number,
];

export interface AirportResult {
  iata: string;
  icao: string | null;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  priority: number;
  score: number;
}

let airportsCache: AirportRecord[] | null = null;
let icaoCache: Record<string, string> | null = null;

export async function loadAirportsData(): Promise<{
  airports: AirportRecord[];
  icaoMap: Record<string, string>;
}> {
  if (airportsCache && icaoCache) {
    return { airports: airportsCache, icaoMap: icaoCache };
  }

  const [airportsRes, icaoRes] = await Promise.all([
    fetch("/data/airports.json"),
    fetch("/data/iata-icao.json"),
  ]);

  if (!airportsRes.ok) throw new Error("Failed to load airports");
  airportsCache = (await airportsRes.json()) as AirportRecord[];
  icaoCache = icaoRes.ok ? ((await icaoRes.json()) as Record<string, string>) : {};

  return { airports: airportsCache, icaoMap: icaoCache };
}

const CITY_COUNTRY_HINTS: Record<string, string[]> = {
  paris: ["FR"],
  london: ["GB"],
  nice: ["FR"],
  geneva: ["CH"],
  ibiza: ["ES"],
  mykonos: ["GR"],
  mallorca: ["ES"],
  zurich: ["CH"],
  dubai: ["AE"],
  "new york": ["US"],
  "palm beach": ["US"],
  "west palm beach": ["US"],
  aspen: ["US"],
  "los angeles": ["US"],
  dallas: ["US"],
};

const MIN_MATCH_SCORE = 200;

const COUNTRY_ALIASES: Record<string, string[]> = {
  france: ["FR"],
  uk: ["GB"],
  "united kingdom": ["GB"],
  switzerland: ["CH"],
  spain: ["ES"],
  greece: ["GR"],
  usa: ["US"],
  "united states": ["US"],
};

function normalizeQuery(q: string): string {
  return q.trim().toLowerCase();
}

function tokenize(q: string): string[] {
  return normalizeQuery(q).split(/\s+/).filter(Boolean);
}

function getIcao(iata: string, icaoMap: Record<string, string>): string | null {
  return icaoMap[iata] || null;
}

function scoreAirport(
  airport: AirportRecord,
  query: string,
  icaoMap: Record<string, string>,
): number {
  const [iata, name, city, country, countryCode, priority] = airport;
  const q = normalizeQuery(query);
  const tokens = tokenize(query);
  const icao = getIcao(iata, icaoMap);
  const cityLower = city.toLowerCase();
  const nameLower = name.toLowerCase();
  const countryLower = country.toLowerCase();
  const iataLower = iata.toLowerCase();
  const icaoLower = icao?.toLowerCase() ?? "";

  let score = 0;

  if (iataLower === q) score += 1000;
  if (icaoLower === q) score += 980;
  if (cityLower === q) score += 900;
  if (nameLower === q) score += 850;
  if (countryLower === q) score += 400;

  if (iataLower.startsWith(q) && q.length >= 2) score += 700;
  if (icaoLower.startsWith(q) && q.length >= 3) score += 680;

  if (cityLower.startsWith(q)) score += 500;
  if (nameLower.includes(q)) score += 300;
  if (cityLower.includes(q)) score += 250;

  for (const token of tokens) {
    if (token.length < 2) continue;
    if (iataLower === token) score += 600;
    if (icaoLower === token) score += 580;
    if (cityLower.startsWith(token)) score += 200;
    if (nameLower.includes(token)) score += 180;
    if (countryLower.includes(token)) score += 120;

    const countryCodes = COUNTRY_ALIASES[token];
    if (countryCodes?.includes(countryCode)) score += 150;
  }

  const hints = CITY_COUNTRY_HINTS[q] ?? CITY_COUNTRY_HINTS[tokens[0] ?? ""];
  if (hints && hints.includes(countryCode)) score += 200;
  if (hints && !hints.includes(countryCode)) score -= 500;

  score += Math.max(0, 20 - priority) * 5;

  return score;
}

export function formatAirportSelection(result: Pick<AirportResult, "city" | "iata">): string {
  return result.iata ? `${result.city} (${result.iata})` : result.city;
}

export function formatAirportCodes(iata: string, icao: string | null): string {
  if (iata && icao) return `${iata} / ${icao}`;
  if (iata) return iata;
  return icao || "";
}

export function toAirportSelection(result: AirportResult): AirportSelection {
  return {
    name: result.name,
    city: result.city,
    country: result.country,
    iata: result.iata || undefined,
    icao: result.icao || undefined,
  };
}

export function isValidAirportSelection(value: AirportSelection | null): boolean {
  return Boolean(value?.iata);
}

/** Major commercial hubs shown when an airport field is focused with no query. */
const POPULAR_COMMERCIAL_IATAS = [
  "JFK",
  "LHR",
  "CDG",
  "DXB",
  "LAX",
  "ORD",
  "ATL",
  "AMS",
  "FRA",
  "MAD",
  "BCN",
  "FCO",
  "IST",
  "MIA",
  "SFO",
  "SIN",
  "DOH",
  "NRT",
] as const;

export async function getPopularAirports(
  limit = 8,
): Promise<AirportResult[]> {
  const results: AirportResult[] = [];
  for (const iata of POPULAR_COMMERCIAL_IATAS) {
    if (results.length >= limit) break;
    const airport = await findAirportByIata(iata);
    if (airport) results.push(airport);
  }
  return results;
}

export async function findAirportByIata(iata: string): Promise<AirportResult | null> {
  const code = iata.toUpperCase();
  const { airports, icaoMap } = await loadAirportsData();
  const row = airports.find(([i]) => i.toUpperCase() === code);
  if (!row) return null;
  const [i, name, city, country, countryCode, priority] = row;
  return {
    iata: i,
    icao: getIcao(i, icaoMap),
    name,
    city,
    country,
    countryCode,
    priority,
    score: 0,
  };
}

export async function searchAirports(
  query: string,
  limit = 8,
): Promise<AirportResult[]> {
  const q = normalizeQuery(query);
  if (q.length < 2) return [];

  const { airports, icaoMap } = await loadAirportsData();

  const scored = airports
    .map((airport) => {
      const score = scoreAirport(airport, query, icaoMap);
      if (score < MIN_MATCH_SCORE) return null;
      const [iata, name, city, country, countryCode, priority] = airport;
      return {
        iata,
        icao: getIcao(iata, icaoMap),
        name,
        city,
        country,
        countryCode,
        priority,
        score,
      } satisfies AirportResult;
    })
    .filter((r): r is AirportResult => r !== null)
    .sort((a, b) => b.score - a.score || a.priority - b.priority);

  const seen = new Set<string>();
  const results: AirportResult[] = [];

  for (const item of scored) {
    const key = item.iata;
    if (seen.has(key)) continue;
    seen.add(key);
    results.push(item);
    if (results.length >= limit) break;
  }

  if (results.length > 1) {
    const topScore = results[0].score;
    const relativeFloor = topScore * 0.55;
    return results.filter((item) => item.score >= relativeFloor);
  }

  return results;
}
