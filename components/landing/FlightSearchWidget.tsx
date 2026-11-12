"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  formatAirportCodes,
  formatAirportSelection,
  getPopularAirports,
  searchAirports,
  toAirportSelection,
  type AirportResult,
} from "@/lib/airport-search";
import {
  ALERT_CABIN_OPTIONS,
  sortMonthValues,
  type AlertCabinClass,
} from "@/lib/price-alerts";
import type { AirportSelection } from "@/lib/types";
import AlertMonthRangeField from "@/components/alerts/AlertMonthRangeField";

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

type SearchStep = "route" | "cabin" | "dates";
type AirportFieldKey = "origin" | "destination";
type OpenPanel = AirportFieldKey | "cabin" | null;

const STEP_ORDER: SearchStep[] = ["route", "cabin", "dates"];

function SeatIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 10.5V7.8A2.8 2.8 0 0 1 8.8 5h6.4A2.8 2.8 0 0 1 18 7.8v2.7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M5 14.5h14v2.2a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 16.7v-2.2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M8 18.5v1.5M16 18.5v1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function formatCabinSelection(cabins: AlertCabinClass[]): string {
  if (cabins.length === 0) return "Select cabin";
  if (cabins.includes("business") && cabins.includes("first")) return "Business & First";
  if (cabins.includes("business")) return "Business";
  return "First";
}

function LandingCabinMultiField({
  cabinClasses,
  open,
  onOpen,
  onClose,
  onToggle,
}: {
  cabinClasses: AlertCabinClass[];
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onToggle: (cabin: AlertCabinClass) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);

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

  return (
    <div
      ref={wrapRef}
      className={`landing-search-field landing-search-field--cabin${open ? " is-open" : ""}`}
    >
      <button
        type="button"
        className="landing-cabin-trigger"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => {
          if (open) onClose();
          else onOpen();
        }}
      >
        <span className="landing-search-icon" aria-hidden="true">
          <SeatIcon />
        </span>
        <span className="landing-search-content">
          <span className="landing-search-label">Cabin</span>
          <span
            className={`landing-search-input${cabinClasses.length === 0 ? " is-placeholder" : ""}`}
          >
            {formatCabinSelection(cabinClasses)}
          </span>
        </span>
      </button>

      {open ? (
        <div className="landing-cabin-panel landing-cabin-panel--multi" role="listbox" aria-multiselectable="true" aria-label="Cabin class">
          <p className="landing-cabin-hint">Select one or both</p>
          <ul>
            {ALERT_CABIN_OPTIONS.map((option) => {
              const selected = cabinClasses.includes(option.value);
              return (
                <li key={option.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={selected ? "is-active" : undefined}
                    onClick={() => onToggle(option.value)}
                  >
                    <span>{option.label}</span>
                    <span className={`landing-cabin-check${selected ? " is-on" : ""}`} aria-hidden="true">
                      {selected ? "✓" : ""}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function defaultTravelMonths(): string[] {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + 1);
  return [`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`];
}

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
  const inputRef = useRef<HTMLInputElement>(null);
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
          ref={inputRef}
          id={`landing-${fieldKey}-input`}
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

/** Real stepped search used on /metasearch — completes into /alerts. */
export default function FlightSearchWidget() {
  const router = useRouter();
  const [step, setStep] = useState<SearchStep>("route");
  const [originDisplay, setOriginDisplay] = useState("");
  const [destinationDisplay, setDestinationDisplay] = useState("");
  const [origin, setOrigin] = useState<AirportSelection | null>(null);
  const [destination, setDestination] = useState<AirportSelection | null>(null);
  const [cabinClasses, setCabinClasses] = useState<AlertCabinClass[]>([]);
  const [travelMonths, setTravelMonths] = useState<string[]>(defaultTravelMonths);
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (step !== "cabin") return;
    setOpenPanel("cabin");
  }, [step]);

  const minMonth = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }, []);

  function toggleCabin(cabin: AlertCabinClass) {
    setCabinClasses((prev) => {
      if (prev.includes(cabin)) {
        return prev.filter((item) => item !== cabin);
      }
      return ALERT_CABIN_OPTIONS.map((option) => option.value).filter(
        (value) => value === cabin || prev.includes(value),
      );
    });
  }

  function buildAlertsUrl(): string {
    const params = new URLSearchParams();
    if (originDisplay) params.set("from", originDisplay);
    if (destinationDisplay) params.set("to", destinationDisplay);
    if (origin?.iata) params.set("fromCode", origin.iata);
    if (destination?.iata) params.set("toCode", destination.iata);
    if (cabinClasses.length) params.set("cabins", cabinClasses.join(","));
    if (travelMonths.length) params.set("months", travelMonths.join(","));
    return `/alerts?${params.toString()}`;
  }

  function goToAlerts() {
    if (!origin?.iata || !destination?.iata || cabinClasses.length === 0) return;
    if (travelMonths.length === 0) return;
    setOpenPanel(null);
    setSubmitting(true);
    router.push(buildAlertsUrl());
  }

  function goNext() {
    if (step === "dates") {
      goToAlerts();
      return;
    }
    const index = STEP_ORDER.indexOf(step);
    if (index < STEP_ORDER.length - 1) {
      setOpenPanel(null);
      setStep(STEP_ORDER[index + 1]);
    }
  }

  function goBack() {
    const index = STEP_ORDER.indexOf(step);
    if (index > 0) {
      setOpenPanel(null);
      setStep(STEP_ORDER[index - 1]);
    }
  }

  function canAdvance() {
    if (step === "route") {
      return Boolean(origin?.iata && destination?.iata);
    }
    if (step === "cabin") return cabinClasses.length > 0;
    if (step === "dates") {
      return travelMonths.length > 0;
    }
    return false;
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (canAdvance()) goNext();
  }

  return (
    <form className="landing-search" onSubmit={onSubmit} aria-label="Set a price alert">
      <input type="hidden" name="origin_iata" value={origin?.iata ?? ""} />
      <input type="hidden" name="destination_iata" value={destination?.iata ?? ""} />
      <input type="hidden" name="cabin_classes" value={cabinClasses.join(",")} />
      <input type="hidden" name="travel_months" value={travelMonths.join(",")} />
      <div className="landing-search-bar landing-search-bar--stepped">
        {step !== "route" ? (
          <button
            type="button"
            className="landing-search-back"
            aria-label="Previous step"
            onClick={goBack}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M19 12H6.5M11 6.5 5.5 12 11 17.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ) : null}

        {step === "route" ? (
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
        ) : null}

        {step === "cabin" ? (
          <LandingCabinMultiField
            cabinClasses={cabinClasses}
            open={openPanel === "cabin"}
            onOpen={() => setOpenPanel("cabin")}
            onClose={() => setOpenPanel(null)}
            onToggle={toggleCabin}
          />
        ) : null}

        {step === "dates" ? (
          <AlertMonthRangeField
            variant="landing"
            months={travelMonths}
            minMonth={minMonth}
            onChange={(nextMonths) => {
              setTravelMonths(sortMonthValues(nextMonths));
            }}
          />
        ) : null}

        <button
          type="button"
          className="btn btn-primary landing-search-btn"
          aria-label={step === "dates" ? "Continue to alert" : "Next"}
          disabled={!canAdvance() || submitting}
          onClick={(event) => {
            event.preventDefault();
            if (canAdvance()) goNext();
          }}
        >
          <ArrowIcon />
        </button>
      </div>
    </form>
  );
}
