"use client";

import { useMemo } from "react";
import SearchRefineBar from "@/components/search/SearchRefineBar";
import SearchResults from "@/components/search/SearchResults";
import { generateMockFlights } from "@/lib/mock-flights";
import { formatSearchSummary, type SearchQuery } from "@/lib/search-params";

export default function SearchPageClient({ query }: { query: SearchQuery }) {
  const summary = formatSearchSummary(query);
  const flights = useMemo(
    () =>
      generateMockFlights({
        from: query.from,
        to: query.to,
        date: query.date,
        passengers: query.passengers,
      }),
    [query.from, query.to, query.date, query.passengers],
  );

  return (
    <div className="search-page">
      <section className="search-page-top">
        <div className="search-page-inner">
          <div className="search-page-toolbar">
            <SearchRefineBar initialQuery={query} />
          </div>
        </div>
      </section>

      <section className="search-page-body">
        <div className="search-page-inner">
          <div className="search-page-count">
            <h1 className="search-page-title">
              {summary ?? "Enter a route and date to compare semi-private flights."}
            </h1>
            {summary ? <p>{flights.length} results</p> : null}
          </div>
          <SearchResults flights={flights} />
        </div>
      </section>
    </div>
  );
}
