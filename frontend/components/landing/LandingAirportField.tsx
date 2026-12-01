"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  formatAirportCodes,
  formatAirportSelection,
  getPopularAirports,
  searchAirports,
  toAirportSelection,
  type AirportResult,
} from "@/lib/airport-search";
import type { AirportSelection } from "@/lib/types";

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 21s7-4.35 7-10a7 7 0 1 0-14 0c0 5.65 7 10 7 10Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="11" r="2.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

type AirportFieldKey = "origin" | "destination";

export function LandingAirportField({
  fieldKey,
  label,
  placeholder,
  display,
  open,
  excludeIata,
  onOpen,
  onClose,
  onChange,
}: {
  fieldKey: AirportFieldKey;
  label: string;
  placeholder: string;
  display: string;
  open: boolean;
  excludeIata?: string;
  onOpen: () => void;
  onClose: () => void;
  onChange: (selection: AirportSelection | null, display: string) => void;
}) {
  const wrapRef = useRef<HTMLLabelElement>(null);
  const [query, setQuery] = useState(display);
  const [results, setResults] = useState<AirportResult[]>([]);
  const [showingPopular, setShowingPopular] = useState(false);
  const [noMatch, setNoMatch] = useState(false);
  const [searching, setSearching] = useState(false);

  const filterResults = useCallback(
    (airports: AirportResult[]) => {
      if (!excludeIata) return airports;
      return airports.filter((airport) => airport.iata !== excludeIata);
    },
    [excludeIata],
  );

  useEffect(() => {
    setQuery(display);
  }, [display]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, onClose]);

  const loadPopular = useCallback(async () => {
    setSearching(true);
    setNoMatch(false);
    try {
      const popular = filterResults(await getPopularAirports(12));
      setResults(popular.slice(0, 8));
      setShowingPopular(true);
    } finally {
      setSearching(false);
    }
  }, [filterResults]);

  const runSearch = useCallback(
    async (value: string) => {
      if (value.trim().length < 2) {
        await loadPopular();
        return;
      }
      setSearching(true);
      setShowingPopular(false);
      try {
        const matches = filterResults(await searchAirports(value, 12));
        const limited = matches.slice(0, 8);
        setResults(limited);
        setNoMatch(limited.length === 0);
      } finally {
        setSearching(false);
      }
    },
    [filterResults, loadPopular],
  );

  const selectAirport = (airport: AirportResult) => {
    const formatted = formatAirportSelection(airport);
    setQuery(formatted);
    onChange(toAirportSelection(airport), formatted);
    onClose();
  };

  const showPanel = open && (searching || results.length > 0 || noMatch);
  const popularLabel =
    fieldKey === "origin" ? "Popular departures" : "Popular destinations";

  return (
    <label
      ref={wrapRef}
      className={`landing-search-field landing-search-field--airport${open ? " is-open" : ""}`}
    >
      <span className="landing-search-icon" aria-hidden="true">
        <PinIcon />
      </span>
      <span className="landing-search-content">
        <span className="landing-search-label">{label}</span>
        <input
          className="landing-search-input"
          type="text"
          name={fieldKey}
          placeholder={placeholder}
          value={query}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-expanded={open}
          aria-haspopup="listbox"
          onFocus={() => {
            onOpen();
            void runSearch(query);
          }}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            onChange(null, value);
            onOpen();
            void runSearch(value);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              onClose();
            }
          }}
        />
      </span>

      {showPanel && searching && results.length === 0 && !noMatch ? (
        <div className="landing-airport-panel landing-airport-panel--empty" role="status">
          <p>Searching…</p>
        </div>
      ) : null}

      {showPanel && results.length > 0 ? (
        <ul
          className="landing-airport-panel"
          role="listbox"
          aria-label={showingPopular ? popularLabel : undefined}
        >
          {results.map((airport) => (
            <li key={airport.iata}>
              <button
                type="button"
                role="option"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectAirport(airport)}
              >
                <strong>{airport.name}</strong>
                <span>
                  {airport.city}, {airport.country} ·{" "}
                  {formatAirportCodes(airport.iata, airport.icao)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {showPanel && noMatch ? (
        <div className="landing-airport-panel landing-airport-panel--empty" role="status">
          <p>No exact airport found</p>
        </div>
      ) : null}
    </label>
  );
}
