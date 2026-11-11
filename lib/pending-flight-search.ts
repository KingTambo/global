export type PendingFlightSearch = {
  originIata: string;
  originDisplay: string;
  destinationIata: string;
  destinationDisplay: string;
  cabinClass: string;
  tripType: string;
  departureDate: string;
  returnDate: string;
  adults: number;
  children: number;
};

export const PENDING_FLIGHT_SEARCH_KEY = "vova-pending-flight-search";

export function savePendingFlightSearch(search: PendingFlightSearch) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(PENDING_FLIGHT_SEARCH_KEY, JSON.stringify(search));
}

export function readPendingFlightSearch(): PendingFlightSearch | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(PENDING_FLIGHT_SEARCH_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PendingFlightSearch;
  } catch {
    return null;
  }
}

export function clearPendingFlightSearch() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(PENDING_FLIGHT_SEARCH_KEY);
}
