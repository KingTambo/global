"use client";

import type { MockFlightOffer } from "@/lib/mock-flights";
import { useFlyerProfile } from "@/components/profile/FlyerProfileContext";
import { BookmarkIcon } from "@/components/profile/ProfileIcons";

function formatUsd(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function SearchResults({ flights }: { flights: MockFlightOffer[] }) {
  const { addSavedRoute, removeSavedRoute, isRouteSaved, profile } = useFlyerProfile();

  if (flights.length === 0) {
    return (
      <div className="search-empty">
        <p>No flights to compare yet.</p>
        <span>Choose a private terminal route and date above.</span>
      </div>
    );
  }

  return (
    <ul className="search-results">
      {flights.map((flight) => {
        const saved = isRouteSaved(flight.originCode, flight.destinationCode);
        const savedId = profile.savedRoutes.find(
          (route) =>
            route.fromCode === flight.originCode &&
            route.toCode === flight.destinationCode,
        )?.id;

        return (
          <li key={flight.id} className="search-result-card">
            <div className="search-result-times">
              <div className="search-result-time-block">
                <strong>{flight.departTime}</strong>
                <span>{flight.originCode}</span>
              </div>
              <div className="search-result-duration" aria-hidden="true">
                <span>{flight.duration}</span>
              </div>
              <div className="search-result-time-block search-result-time-block--end">
                <strong>{flight.arriveTime}</strong>
                <span>{flight.destinationCode}</span>
              </div>
            </div>

            <div className="search-result-divider" aria-hidden="true" />

            <div className="search-result-main">
              <p className="search-result-carrier">{flight.carrier}</p>
              <p className="search-result-detail">
                {flight.aircraft}
                <span>·</span>
                {flight.checkInCutoff}
              </p>
            </div>

            <div className="search-result-aside">
              <div className="search-result-price">
                <strong>{formatUsd(flight.price)}</strong>
                <span>per seat</span>
              </div>
              <div className="search-result-aside-actions">
                <button
                  type="button"
                  className={
                    saved
                      ? "search-result-bookmark search-result-bookmark--saved"
                      : "search-result-bookmark"
                  }
                  aria-label={saved ? "Remove saved route" : "Save route to profile"}
                  aria-pressed={saved}
                  onClick={() => {
                    if (saved && savedId) {
                      removeSavedRoute(savedId);
                      return;
                    }
                    addSavedRoute({
                      fromCode: flight.originCode,
                      fromLabel: `${flight.originCity} (${flight.originCode})`,
                      toCode: flight.destinationCode,
                      toLabel: `${flight.destinationCity} (${flight.destinationCode})`,
                    });
                  }}
                >
                  <BookmarkIcon filled={saved} />
                </button>
                <button type="button" className="search-result-select">
                  Select
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
