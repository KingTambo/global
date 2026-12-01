import { PRIVATE_TERMINALS, type PrivateTerminal } from "@/lib/private-terminals";

export type SearchQuery = {
  from: string;
  to: string;
  date: string;
  passengers: number;
};

export function findTerminal(code: string | null | undefined): PrivateTerminal | null {
  if (!code) return null;
  return PRIVATE_TERMINALS.find((t) => t.code === code) ?? null;
}

export function parseSearchQuery(
  params: URLSearchParams | Record<string, string | string[] | undefined>,
): SearchQuery {
  const read = (key: string) => {
    if (params instanceof URLSearchParams) return params.get(key) ?? "";
    const value = params[key];
    return Array.isArray(value) ? value[0] ?? "" : value ?? "";
  };

  const passengersRaw = Number.parseInt(read("passengers") || "1", 10);

  return {
    from: read("from").toUpperCase(),
    to: read("to").toUpperCase(),
    date: read("date"),
    passengers: Number.isFinite(passengersRaw)
      ? Math.min(Math.max(passengersRaw, 1), 6)
      : 1,
  };
}

export function formatSearchSummary(query: SearchQuery): string | null {
  const origin = findTerminal(query.from);
  const destination = findTerminal(query.to);
  if (!origin || !destination || !query.date) return null;

  // Parse as UTC noon so server and client format the same calendar day.
  const date = new Date(`${query.date}T12:00:00.000Z`);
  const dateLabel = Number.isNaN(date.getTime())
    ? query.date
    : new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);

  const paxLabel =
    query.passengers === 1 ? "1 passenger" : `${query.passengers} passengers`;

  return `${origin.label} → ${destination.label} · ${dateLabel} · ${paxLabel}`;
}

export function buildSearchHref(query: SearchQuery): string {
  const params = new URLSearchParams({
    from: query.from,
    to: query.to,
    date: query.date,
    passengers: String(query.passengers),
  });
  return `/search?${params.toString()}`;
}
