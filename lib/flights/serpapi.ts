import type { SerpBookingOption } from "@/lib/flights/booking-options";

const SERPAPI_ENDPOINT = "https://serpapi.com/search.json";

export function getSerpApiKey(): string | undefined {
  return process.env.SERPAPI_API_KEY?.trim() || undefined;
}

type BookingOptionsResponse = {
  booking_options?: SerpBookingOption[];
  error?: string;
};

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
