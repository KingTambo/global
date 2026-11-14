/**
 * Helpers for Google Flights booking options from SerpApi.
 * Airline and OTA sellers are both fine — pick the cheapest bookable offer.
 */

export type SerpBookingRequest = {
  url: string;
  post_data?: string;
};

export type SerpBookingOffer = {
  book_with?: string;
  airline?: boolean;
  price?: number;
  booking_request?: SerpBookingRequest;
};

export type SerpBookingOption = {
  together?: SerpBookingOffer;
  departing?: SerpBookingOffer;
  returning?: SerpBookingOffer;
};

export type BookingHandoff = {
  bookWith: string;
  price?: number;
  url: string;
  postData?: string;
};

/** @deprecated Use BookingHandoff */
export type AirlineBookingHandoff = BookingHandoff;

function offerFromOption(option: SerpBookingOption): SerpBookingOffer | null {
  return option.together ?? option.departing ?? null;
}

/**
 * Pick the cheapest bookable offer from SerpApi `booking_options`
 * (airline or OTA — whichever is cheapest).
 */
export function pickBookingOption(
  bookingOptions: SerpBookingOption[] | null | undefined,
): BookingHandoff | null {
  const offers = (bookingOptions ?? [])
    .map(offerFromOption)
    .filter((offer): offer is SerpBookingOffer => Boolean(offer?.booking_request?.url));

  if (offers.length === 0) return null;

  offers.sort((a, b) => (a.price ?? Number.POSITIVE_INFINITY) - (b.price ?? Number.POSITIVE_INFINITY));
  const best = offers[0];
  const request = best.booking_request;
  if (!request?.url) return null;

  return {
    bookWith: best.book_with?.trim() || "Booking site",
    price: best.price,
    url: request.url,
    postData: request.post_data || undefined,
  };
}

/** @deprecated Use pickBookingOption */
export function pickAirlineBooking(
  bookingOptions: SerpBookingOption[] | null | undefined,
): BookingHandoff | null {
  return pickBookingOption(bookingOptions);
}

export type BookHandoffPathInput = {
  bookingToken: string;
  departureId?: string;
  arrivalId?: string;
  outboundDate?: string;
  type?: "1" | "2" | "3";
  travelClass?: "1" | "2" | "3" | "4";
};

/** Build the in-app book URL that resolves a SerpApi booking_token on click. */
export function buildBookHandoffPath(input: string | BookHandoffPathInput): string {
  const opts = typeof input === "string" ? { bookingToken: input } : input;
  const params = new URLSearchParams({ token: opts.bookingToken });
  if (opts.departureId) params.set("departure_id", opts.departureId);
  if (opts.arrivalId) params.set("arrival_id", opts.arrivalId);
  if (opts.outboundDate) params.set("outbound_date", opts.outboundDate);
  if (opts.type) params.set("type", opts.type);
  if (opts.travelClass) params.set("travel_class", opts.travelClass);
  return `/book?${params.toString()}`;
}
