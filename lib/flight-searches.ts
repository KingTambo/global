import type { PendingFlightSearch } from "@/lib/pending-flight-search";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function saveFlightSearch(
  supabase: SupabaseClient,
  userId: string,
  search: PendingFlightSearch,
) {
  const { error } = await supabase.from("flight_searches").insert({
    user_id: userId,
    origin_iata: search.originIata || null,
    origin_display: search.originDisplay || null,
    destination_iata: search.destinationIata || null,
    destination_display: search.destinationDisplay || null,
    cabin_class: search.cabinClass,
    trip_type: search.tripType,
    departure_date: search.departureDate || null,
    return_date: search.returnDate || null,
    adults: search.adults,
    children: search.children,
  });

  if (error) throw error;
}
