"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { AirportSelection } from "@/lib/types";
import { LandingAirportField } from "@/components/landing/FlightSearchWidget";

function ArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12h12.5M13 6.5 18.5 12 13 17.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const LOGIN_HREF = `/auth/login?next=${encodeURIComponent("/metasearch")}`;

type OpenPanel = "origin" | "destination" | null;

/** Looks like metasearch route step; opens login only after both airports are chosen. */
export default function LandingSignInSearch() {
  const router = useRouter();
  const [originDisplay, setOriginDisplay] = useState("");
  const [destinationDisplay, setDestinationDisplay] = useState("");
  const [origin, setOrigin] = useState<AirportSelection | null>(null);
  const [destination, setDestination] = useState<AirportSelection | null>(null);
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const [submitting, setSubmitting] = useState(false);

  const canContinue = Boolean(origin?.iata && destination?.iata);

  function goToLogin() {
    if (!canContinue || submitting) return;
    setOpenPanel(null);
    setSubmitting(true);
    router.push(LOGIN_HREF);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    goToLogin();
  }

  return (
    <form
      className="landing-search"
      aria-label="Choose a route to continue"
      onSubmit={onSubmit}
    >
      <div className="landing-search-bar landing-search-bar--stepped">
        <div className="landing-route-fields">
          <LandingAirportField
            fieldKey="origin"
            label="Departure"
            placeholder="City or airport"
            display={originDisplay}
            open={openPanel === "origin"}
            excludeIata={destination?.iata}
            onOpen={() => setOpenPanel("origin")}
            onClose={() => setOpenPanel(null)}
            onChange={(selection, display) => {
              setOrigin(selection);
              setOriginDisplay(display);
              if (selection?.iata) {
                window.setTimeout(() => setOpenPanel("destination"), 0);
              }
            }}
          />
          <LandingAirportField
            fieldKey="destination"
            label="Destination"
            placeholder="Where to?"
            display={destinationDisplay}
            open={openPanel === "destination"}
            excludeIata={origin?.iata}
            onOpen={() => setOpenPanel("destination")}
            onClose={() => setOpenPanel(null)}
            onChange={(selection, display) => {
              setDestination(selection);
              setDestinationDisplay(display);
            }}
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary landing-search-btn"
          aria-label="Continue to sign in"
          disabled={!canContinue || submitting}
          onClick={(event) => {
            event.preventDefault();
            goToLogin();
          }}
        >
          <ArrowIcon />
        </button>
      </div>
    </form>
  );
}
