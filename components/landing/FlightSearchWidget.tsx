"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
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
import { saveFlightSearch } from "@/lib/flight-searches";
import {
  savePendingFlightSearch,
  type PendingFlightSearch,
} from "@/lib/pending-flight-search";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AirportSelection } from "@/lib/types";
import LandingDatesField, {
  LandingTripTypeField,
  type LandingTripType,
} from "@/components/landing/LandingDatesField";
import LandingCabinField, {
  type LandingCabinClass,
} from "@/components/landing/LandingCabinField";
import LandingPassengersField from "@/components/landing/LandingPassengersField";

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

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" />
      <path d="M16.5 16.5 21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

type SearchStep = "route" | "cabin" | "trip" | "dates" | "passengers";
type AirportFieldKey = "origin" | "destination";
type DateTarget = "departure" | "return";
type OpenPanel = AirportFieldKey | DateTarget | "cabin" | "passengers" | null;

const STEP_ORDER: SearchStep[] = ["route", "cabin", "trip", "dates", "passengers"];

function LandingAirportField({
  fieldKey,
  label,
  placeholder,
  display,
  open,
  onOpen,
  onClose,
  onChange,
}: {
  fieldKey: AirportFieldKey;
  label: string;
  placeholder: string;
  display: string;
  open: boolean;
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
      const popular = await getPopularAirports(8);
      setResults(popular);
      setShowingPopular(true);
    } finally {
      setSearching(false);
    }
  }, []);

  const runSearch = useCallback(
    async (value: string) => {
      if (value.trim().length < 2) {
        await loadPopular();
        return;
      }
      setSearching(true);
      setShowingPopular(false);
      try {
        const matches = await searchAirports(value, 8);
        setResults(matches);
        setNoMatch(matches.length === 0);
      } finally {
        setSearching(false);
      }
    },
    [loadPopular],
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

export default function FlightSearchWidget({
  requireAuth = true,
}: {
  requireAuth?: boolean;
} = {}) {
  const router = useRouter();
  const [step, setStep] = useState<SearchStep>("route");
  const [originDisplay, setOriginDisplay] = useState("");
  const [destinationDisplay, setDestinationDisplay] = useState("");
  const [origin, setOrigin] = useState<AirportSelection | null>(null);
  const [destination, setDestination] = useState<AirportSelection | null>(null);
  const [cabinClass, setCabinClass] = useState<LandingCabinClass>("economy");
  const [tripType, setTripType] = useState<LandingTripType>("return");
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [adults, setAdults] = useState(1);
  const [childrenCount, setChildrenCount] = useState(0);
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!openPanel) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [openPanel]);

  function goNext() {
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
      return Boolean(
        (origin?.iata || originDisplay.trim()) &&
          (destination?.iata || destinationDisplay.trim()),
      );
    }
    if (step === "cabin") return Boolean(cabinClass);
    if (step === "trip") return Boolean(tripType);
    if (step === "dates") {
      if (!departureDate) return false;
      if (tripType === "return") return Boolean(returnDate);
      return true;
    }
    return true;
  }

  function buildPendingSearch(): PendingFlightSearch {
    return {
      originIata: origin?.iata ?? "",
      originDisplay,
      destinationIata: destination?.iata ?? "",
      destinationDisplay,
      cabinClass,
      tripType,
      departureDate,
      returnDate: tripType === "return" ? returnDate : "",
      adults,
      children: childrenCount,
    };
  }

  function buildFlightsUrl(pending: PendingFlightSearch): string {
    const params = new URLSearchParams();
    if (pending.originDisplay) params.set("from", pending.originDisplay);
    if (pending.destinationDisplay) params.set("to", pending.destinationDisplay);
    if (pending.originIata) params.set("fromCode", pending.originIata);
    if (pending.destinationIata) params.set("toCode", pending.destinationIata);
    if (pending.departureDate) params.set("depart", pending.departureDate);
    if (pending.returnDate) params.set("return", pending.returnDate);
    params.set("adults", String(pending.adults));
    params.set("children", String(pending.children));
    params.set("cabin", pending.cabinClass);
    params.set("trip", pending.tripType);
    return `/flights?${params.toString()}`;
  }

  async function finishSearch() {
    if (submitting) return;
    setSubmitting(true);

    const pending = buildPendingSearch();

    if (!requireAuth) {
      router.push(buildFlightsUrl(pending));
      setSubmitting(false);
      return;
    }

    try {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        savePendingFlightSearch(pending);
        router.push("/auth/login?next=/metasearch");
        return;
      }

      await saveFlightSearch(supabase, user.id, pending);
      router.push(buildFlightsUrl(pending));
    } catch {
      savePendingFlightSearch(pending);
      router.push("/auth/login?next=/metasearch");
    } finally {
      setSubmitting(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (step !== "passengers") {
      if (canAdvance()) goNext();
      return;
    }
    void finishSearch();
  }

  const isFinalStep = step === "passengers";

  return (
    <form className="landing-search" onSubmit={onSubmit} aria-label="Search flights">
      <input type="hidden" name="origin_iata" value={origin?.iata ?? ""} />
      <input type="hidden" name="destination_iata" value={destination?.iata ?? ""} />
      <input type="hidden" name="cabin_class" value={cabinClass} />
      <input type="hidden" name="trip_type" value={tripType} />
      <input type="hidden" name="departure_date" value={departureDate} />
      <input type="hidden" name="return_date" value={returnDate} />
      <input type="hidden" name="adults" value={adults} />
      <input type="hidden" name="children" value={childrenCount} />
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
              onOpen={() => setOpenPanel("origin")}
              onClose={() => setOpenPanel(null)}
              onChange={(selection, display) => {
                setOrigin(selection);
                setOriginDisplay(display);
              }}
            />
            <LandingAirportField
              fieldKey="destination"
              label="Destination"
              placeholder="Where to?"
              display={destinationDisplay}
              open={openPanel === "destination"}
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
          <LandingCabinField
            cabinClass={cabinClass}
            open={openPanel === "cabin"}
            onOpen={() => setOpenPanel("cabin")}
            onClose={() => setOpenPanel(null)}
            onChange={setCabinClass}
          />
        ) : null}

        {step === "trip" ? (
          <LandingTripTypeField
            tripType={tripType}
            onChange={(next) => {
              setTripType(next);
              if (next === "one-way") setReturnDate("");
            }}
          />
        ) : null}

        {step === "dates" ? (
          <LandingDatesField
            tripType={tripType}
            departureDate={departureDate}
            returnDate={returnDate}
            openTarget={
              openPanel === "departure" || openPanel === "return" ? openPanel : null
            }
            onOpenTarget={(target) => setOpenPanel(target)}
            onClose={() => setOpenPanel(null)}
            onDatesChange={(nextDeparture, nextReturn) => {
              setDepartureDate(nextDeparture);
              setReturnDate(nextReturn);
            }}
          />
        ) : null}

        {step === "passengers" ? (
          <LandingPassengersField
            adults={adults}
            childrenCount={childrenCount}
            open={openPanel === "passengers"}
            onOpen={() => setOpenPanel("passengers")}
            onClose={() => setOpenPanel(null)}
            onAdultsChange={setAdults}
            onChildrenChange={setChildrenCount}
          />
        ) : null}

        <button
          type={isFinalStep ? "submit" : "button"}
          className="btn btn-primary landing-search-btn"
          aria-label={isFinalStep ? "Search" : "Next"}
          disabled={(!isFinalStep && !canAdvance()) || submitting}
          onClick={(event) => {
            if (isFinalStep) return;
            event.preventDefault();
            if (canAdvance()) goNext();
          }}
        >
          {isFinalStep ? <SearchIcon /> : <ArrowIcon />}
        </button>
      </div>
    </form>
  );
}
