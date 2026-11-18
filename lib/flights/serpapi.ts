import type { SerpBookingOption } from "@/lib/flights/booking-options";
import type { AlertCabinClass } from "@/lib/price-alerts";

const SERPAPI_ENDPOINT = "https://serpapi.com/search.json";

export function getSerpApiKey(): string | undefined {
  return process.env.SERPAPI_API_KEY?.trim() || undefined;
}

/** Google Flights travel_class: 1 economy, 2 premium, 3 business, 4 first */
export function cabinToTravelClass(cabins: AlertCabinClass[]): "1" | "3" | "4" {
  if (cabins.includes("economy")) return "1";
  if (cabins.includes("business")) return "3";
  return "4";
}

export type SerpFlightResult = {
  price: number;
  bookingToken: string;
  airline?: string;
};

type FlightSearchResponse = {
  best_flights?: Array<{
    price?: number;
    booking_token?: string;
    flights?: Array<{ airline?: string }>;
  }>;
  other_flights?: Array<{
    price?: number;
    booking_token?: string;
    flights?: Array<{ airline?: string }>;
  }>;
  error?: string;
};

type BookingOptionsResponse = {
  booking_options?: SerpBookingOption[];
  error?: string;
};

export type SearchFlightsInput = {
  departureId: string;
  arrivalId: string;
  outboundDate: string;
  travelClass: "1" | "3" | "4";
  currency?: string;
};

/** One-way Google Flights search. Returns the cheapest bookable fare. */
export async function searchCheapestFlight(
  input: SearchFlightsInput,
): Promise<SerpFlightResult | null> {
  const apiKey = getSerpApiKey();
  if (!apiKey) {
    throw new Error("SERPAPI_API_KEY is not set.");
  }

  const params = new URLSearchParams({
    engine: "google_flights",
    api_key: apiKey,
    departure_id: input.departureId,
    arrival_id: input.arrivalId,
    outbound_date: input.outboundDate,
    type: "2",
    travel_class: input.travelClass,
    currency: input.currency || "USD",
    hl: "en",
    gl: "us",
    adults: "1",
  });

  const response = await fetch(`${SERPAPI_ENDPOINT}?${params.toString()}`, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`SerpApi flight search failed (${response.status}).`);
  }

  const data = (await response.json()) as FlightSearchResponse;
  if (data.error) {
    throw new Error(data.error);
  }

  const rows = [...(data.best_flights ?? []), ...(data.other_flights ?? [])]
    .filter(
      (row): row is { price: number; booking_token: string; flights?: Array<{ airline?: string }> } =>
        typeof row.price === "number" && Boolean(row.booking_token),
    )
    .sort((a, b) => a.price - b.price);

  const best = rows[0];
  if (!best) return null;

  return {
    price: best.price,
    bookingToken: best.booking_token,
    airline: best.flights?.[0]?.airline,
  };
}

export type FetchBookingOptionsInput = {
  bookingToken: string;
  departureId?: string;
  arrivalId?: string;
  outboundDate?: string;
  type?: "1" | "2" | "3";
  travelClass?: "1" | "2" | "3" | "4";
};

/** Resolve Google Flights booking options for a flight `booking_token`. */
export async function fetchBookingOptions(
  input: string | FetchBookingOptionsInput,
): Promise<SerpBookingOption[]> {
  const apiKey = getSerpApiKey();
  if (!apiKey) {
    throw new Error("SERPAPI_API_KEY is not set.");
  }

  const opts = typeof input === "string" ? { bookingToken: input } : input;

  const params = new URLSearchParams({
    engine: "google_flights",
    api_key: apiKey,
    booking_token: opts.bookingToken,
    currency: "USD",
    hl: "en",
    gl: "us",
  });

  if (opts.departureId) params.set("departure_id", opts.departureId);
  if (opts.arrivalId) params.set("arrival_id", opts.arrivalId);
  if (opts.outboundDate) params.set("outbound_date", opts.outboundDate);
  if (opts.type) params.set("type", opts.type);
  if (opts.travelClass) params.set("travel_class", opts.travelClass);

  const response = await fetch(`${SERPAPI_ENDPOINT}?${params.toString()}`, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`SerpApi booking options failed (${response.status}).`);
  }

  const data = (await response.json()) as BookingOptionsResponse;
  if (data.error) {
    throw new Error(data.error);
  }

  return data.booking_options ?? [];
}
