"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  addMonths,
  formatHeroShortDate,
  getTodayIso,
  isPastDate,
  isoFromLocalDate,
  parseIsoToLocalDate,
  startOfMonth,
} from "@/lib/dates";
import {
  formatAirportSelection,
  getPopularAirports,
  searchAirports,
  toAirportSelection,
  type AirportResult,
} from "@/lib/airport-search";
import {
  ALL_MOCK_FLIGHTS,
  BAG_LABELS,
  getDepartPeriod,
  type DepartPeriod,
  type FlightResult,
} from "@/lib/flights/mock-results";
import { requestOnboarding } from "@/lib/onboarding";
import { SITE } from "@/lib/site";
import type { AirportSelection } from "@/lib/types";

export type FlightsSearchParams = {
  from?: string;
  to?: string;
  fromCode?: string;
  toCode?: string;
  depart?: string;
  returnDate?: string;
  adults?: string;
  children?: string;
  cabin?: string;
  trip?: string;
};

type FilterSection =
  | "Stops"
  | "Airlines"
  | "Bags"
  | "Price"
  | "Times"
  | "Emissions"
  | "Connecting airports"
  | "Duration";

type FlightFilters = {
  stops: number[];
  airlines: string[];
  bags: FlightResult["bags"][];
  maxPrice: number | null;
  times: DepartPeriod[];
  emissions: "any" | "good";
  connections: string[];
  maxDuration: number | null;
};

const DEFAULT_FILTERS: FlightFilters = {
  stops: [],
  airlines: [],
  bags: [],
  maxPrice: null,
  times: [],
  emissions: "any",
  connections: [],
  maxDuration: null,
};

const FILTER_SECTIONS: FilterSection[] = [
  "Stops",
  "Airlines",
  "Bags",
  "Price",
  "Times",
  "Emissions",
  "Connecting airports",
  "Duration",
];

const TIME_OPTIONS: { value: DepartPeriod; label: string; hint: string }[] = [
  { value: "morning", label: "Morning", hint: "5:00 AM – 11:59 AM" },
  { value: "afternoon", label: "Afternoon", hint: "12:00 PM – 4:59 PM" },
  { value: "evening", label: "Evening", hint: "5:00 PM – 8:59 PM" },
  { value: "night", label: "Night", hint: "9:00 PM – 4:59 AM" },
];

const PRICE_OPTIONS = [
  { value: 800, label: "Under $800" },
  { value: 900, label: "Under $900" },
  { value: 1000, label: "Under $1,000" },
] as const;

const DURATION_OPTIONS = [
  { value: 480, label: "Under 8 hours" },
  { value: 720, label: "Under 12 hours" },
  { value: 1440, label: "Under 24 hours" },
] as const;

function formatShortDate(iso?: string): string {
  if (!iso) return "Add date";
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function PlaneIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5L21 16Z"
        fill="currentColor"
      />
    </svg>
  );
}

function BagIcon({ included }: { included: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="6.5" y="8" width="11" height="12" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M10 8V5.8A2.8 2.8 0 0 1 12.8 3h0A2.8 2.8 0 0 1 15.5 5.8V8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path d="M6.5 12.5h11" stroke="currentColor" strokeWidth="1.7" />
      {!included ? (
        <path d="M4.5 19.5 19.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      ) : null}
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const WEEKDAY_LABELS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function monthLabel(date: Date): string {
  return `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

function buildMonthGrid(month: Date): Array<{ iso: string; inMonth: boolean }> {
  const first = startOfMonth(month);
  const startOffset = (first.getDay() + 6) % 7;
  const gridStart = new Date(first.getFullYear(), first.getMonth(), 1 - startOffset);
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index,
    );
    return {
      iso: isoFromLocalDate(day),
      inMonth: day.getMonth() === month.getMonth(),
    };
  });
}

function FlightsDatesCalendar({
  tripType,
  departDate,
  returnDate,
  onApply,
}: {
  tripType: TripType;
  departDate: string;
  returnDate: string;
  onApply: (depart: string, returnDate: string) => void;
}) {
  const today = getTodayIso();
  const [draftDepart, setDraftDepart] = useState(departDate);
  const [draftReturn, setDraftReturn] = useState(returnDate);
  const [picking, setPicking] = useState<"departure" | "return">(
    tripType === "return" && departDate && !returnDate ? "return" : "departure",
  );
  const [viewMonth, setViewMonth] = useState(() => {
    const seed =
      picking === "return" ? returnDate || departDate || today : departDate || today;
    const parsed = parseIsoToLocalDate(seed);
    return startOfMonth(parsed ?? parseIsoToLocalDate(today)!);
  });

  useEffect(() => {
    setDraftDepart(departDate);
    setDraftReturn(returnDate);
    setPicking(tripType === "return" && departDate && !returnDate ? "return" : "departure");
  }, [departDate, returnDate, tripType]);

  useEffect(() => {
    if (tripType === "one-way") setPicking("departure");
  }, [tripType]);

  const canGoPrev =
    viewMonth.getTime() > startOfMonth(parseIsoToLocalDate(today)!).getTime();
  const days = buildMonthGrid(viewMonth);

  function handleDayClick(iso: string) {
    if (isPastDate(iso)) return;

    if (tripType === "one-way" || picking === "departure") {
      setDraftDepart(iso);
      if (tripType === "one-way") {
        setDraftReturn("");
        return;
      }
      if (draftReturn && draftReturn < iso) setDraftReturn("");
      setPicking("return");
      return;
    }

    if (draftDepart && iso < draftDepart) {
      setDraftDepart(iso);
      setDraftReturn("");
      setPicking("return");
      return;
    }

    setDraftReturn(iso);
  }

  return (
    <div className="gf-cal">
      <div className="gf-cal-nav">
        <button
          type="button"
          className="gf-cal-nav-btn"
          aria-label="Previous month"
          disabled={!canGoPrev}
          onClick={() => setViewMonth((prev) => addMonths(prev, -1))}
        >
          <ChevronLeftIcon />
        </button>
        <p>{monthLabel(viewMonth)}</p>
        <button
          type="button"
          className="gf-cal-nav-btn"
          aria-label="Next month"
          onClick={() => setViewMonth((prev) => addMonths(prev, 1))}
        >
          <ChevronRightIcon />
        </button>
      </div>

      {tripType === "return" ? (
        <p className="gf-cal-hint">
          {picking === "departure" ? "Pick departure" : "Pick return"}
          {draftDepart || draftReturn ? (
            <span>
              {draftDepart ? formatHeroShortDate(draftDepart) : "—"}
              {" – "}
              {draftReturn ? formatHeroShortDate(draftReturn) : "—"}
            </span>
          ) : null}
        </p>
      ) : (
        <p className="gf-cal-hint">
          {draftDepart ? formatHeroShortDate(draftDepart) : "Pick a date"}
        </p>
      )}

      <div className="gf-cal-weekdays" aria-hidden="true">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      <div className="gf-cal-days" role="grid" aria-label={monthLabel(viewMonth)}>
        {days.map(({ iso, inMonth }) => {
          const disabled = !inMonth || isPastDate(iso);
          const isDeparture = iso === draftDepart;
          const isReturn = tripType === "return" && iso === draftReturn;
          const inRange =
            tripType === "return" &&
            Boolean(draftDepart) &&
            Boolean(draftReturn) &&
            iso > draftDepart &&
            iso < draftReturn;

          return (
            <button
              key={iso}
              type="button"
              role="gridcell"
              disabled={disabled}
              aria-label={iso}
              aria-selected={isDeparture || isReturn}
              className={[
                "gf-cal-day",
                !inMonth ? "is-outside" : "",
                disabled ? "is-disabled" : "",
                isDeparture ? "is-depart" : "",
                isReturn ? "is-return" : "",
                inRange ? "is-range" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => handleDayClick(iso)}
            >
              <span>{parseInt(iso.slice(8, 10), 10)}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="gf-meta-done"
        disabled={!draftDepart || (tripType === "return" && !draftReturn)}
        onClick={() => onApply(draftDepart, tripType === "one-way" ? "" : draftReturn)}
      >
        Done
      </button>
    </div>
  );
}

function TuneIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 7h10M14 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM4 17h6M10 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM20 17h-6M20 7h-2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function countActiveFilters(filters: FlightFilters): number {
  return (
    filters.stops.length +
    filters.airlines.length +
    filters.bags.length +
    (filters.maxPrice ? 1 : 0) +
    filters.times.length +
    (filters.emissions === "good" ? 1 : 0) +
    filters.connections.length +
    (filters.maxDuration ? 1 : 0)
  );
}

function applyFilters(flights: FlightResult[], filters: FlightFilters): FlightResult[] {
  return flights.filter((flight) => {
    if (filters.stops.length && !filters.stops.includes(flight.stops > 1 ? 2 : flight.stops)) {
      return false;
    }
    if (filters.airlines.length && !filters.airlines.includes(flight.airline)) {
      return false;
    }
    if (filters.bags.length && !filters.bags.includes(flight.bags)) {
      return false;
    }
    if (filters.maxPrice != null && flight.price > filters.maxPrice) {
      return false;
    }
    if (filters.times.length && !filters.times.includes(getDepartPeriod(flight.departTime))) {
      return false;
    }
    if (filters.emissions === "good" && flight.emissionsDelta !== "good") {
      return false;
    }
    if (
      filters.connections.length &&
      (!flight.connectingAirport || !filters.connections.includes(flight.connectingAirport))
    ) {
      return false;
    }
    if (filters.maxDuration != null && flight.durationMinutes > filters.maxDuration) {
      return false;
    }
    return true;
  });
}

type TripType = "one-way" | "return";
type CabinClass = "economy" | "premium_economy" | "business" | "first";
type MetaPanel = "dates" | "trip" | "travelers" | "cabin" | null;

const CABIN_PRICE_MULT: Record<CabinClass, number> = {
  economy: 1,
  premium_economy: 1.35,
  business: 2.15,
  first: 3.1,
};

function buildSearchResults(input: {
  fromCode: string;
  toCode: string;
  tripType: TripType;
  adults: number;
  children: number;
  cabin: CabinClass;
}): FlightResult[] {
  const cabinMult = CABIN_PRICE_MULT[input.cabin];
  const travelerMult = Math.max(1, input.adults) + input.children * 0.7;
  return ALL_MOCK_FLIGHTS.map((flight) => {
    const route =
      flight.stops > 0 && flight.connectingAirport
        ? `${input.fromCode}–${flight.connectingAirport}–${input.toCode}`
        : `${input.fromCode}–${input.toCode}`;
    return {
      ...flight,
      airports: route,
      price: Math.max(
        49,
        Math.round((flight.price * cabinMult * travelerMult) / (input.tripType === "one-way" ? 1.55 : 1)),
      ),
      tripLabel: input.tripType === "one-way" ? "one way" : "round trip",
    };
  });
}

const CABIN_OPTIONS: { value: CabinClass; label: string }[] = [
  { value: "economy", label: "Economy" },
  { value: "premium_economy", label: "Premium economy" },
  { value: "business", label: "Business" },
  { value: "first", label: "First" },
];

function normalizeTrip(trip?: string): TripType {
  return trip === "one-way" ? "one-way" : "return";
}

function normalizeCabin(cabin?: string): CabinClass {
  if (cabin === "premium_economy") return "premium_economy";
  if (cabin === "business" || cabin === "business-first") return "business";
  if (cabin === "first") return "first";
  return "economy";
}

function cabinLabel(cabin: CabinClass): string {
  return CABIN_OPTIONS.find((option) => option.value === cabin)?.label ?? "Economy";
}

function FlightArrowIcon() {
  return (
    <svg className="gf-flight-arrow" width="20" height="10" viewBox="0 0 20 10" aria-hidden="true">
      <path d="M0 5h16M12 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FlightRow({ flight }: { flight: FlightResult }) {
  const airportParts = flight.airports.split(/[–-]/).map((part) => part.trim()).filter(Boolean);
  const fromAirport = airportParts[0] || "";
  const toAirport = airportParts[airportParts.length - 1] || "";
  const stopText =
    flight.stops > 0 && flight.connectingAirport
      ? `${flight.stopLabel} in ${flight.connectingAirport}`
      : flight.stopLabel;
  const arriveLabel = (
    <>
      {flight.arriveTime}
      {flight.arriveNextDay ? <sup>+1</sup> : null}
    </>
  );

  return (
    <button type="button" className="gf-flight">
      <span className="gf-flight-inner">
        <span className="gf-airline-mark" aria-hidden="true">
          {flight.airlineCode}
        </span>

        {/* Desktop columns (Google Flights ≥841px) */}
        <span className="gf-flight-desktop">
          <span className="gf-flight-times">
            <span className="gf-flight-times-range">
              {flight.departTime} – {arriveLabel}
            </span>
            <span className="gf-flight-carrier">{flight.airline}</span>
          </span>
          <span className="gf-flight-duration-col">
            <span className="gf-flight-duration">{flight.duration}</span>
            <span className="gf-flight-airports">
              {fromAirport}–{toAirport}
            </span>
          </span>
          <span className="gf-flight-stops-col">
            <span className="gf-flight-stops">{stopText}</span>
          </span>
          <span className="gf-flight-price-col">
            <span className="gf-flight-price-row">
              <span className="gf-flight-bags" aria-label={BAG_LABELS[flight.bags]}>
                <BagIcon included={flight.bags !== "basic"} />
              </span>
              <strong className="gf-flight-price-value">{formatMoney(flight.price)}</strong>
            </span>
            <span className="gf-flight-trip">{flight.tripLabel}</span>
          </span>
        </span>

        {/* Mobile grid (Google Flights ≤840px) */}
        <span className="gf-flight-mobile">
          <span className="gf-flight-depart-time">{flight.departTime}</span>
          <span className="gf-flight-depart-code">{fromAirport}</span>
          <span className="gf-flight-arrow-wrap" aria-hidden="true">
            <FlightArrowIcon />
          </span>
          <span className="gf-flight-arrive-time">{arriveLabel}</span>
          <span className="gf-flight-arrive-code">{toAirport}</span>
          <span className="gf-flight-price-row gf-flight-price-row--mobile">
            <span className="gf-flight-bags" aria-label={BAG_LABELS[flight.bags]}>
              <BagIcon included={flight.bags !== "basic"} />
            </span>
            <strong className="gf-flight-price-value">{formatMoney(flight.price)}</strong>
          </span>
          <span className="gf-flight-trip gf-flight-trip--mobile">{flight.tripLabel}</span>
          <span className="gf-flight-meta">
            <span>{stopText}</span>
            <span className="gf-flight-meta-sep" aria-hidden="true" />
            <span>{flight.duration}</span>
          </span>
        </span>
      </span>

      <span className="gf-flight-chevron" aria-hidden="true">
        <ChevronDownIcon />
      </span>
    </button>
  );
}

function DestinationSearchPopup({
  open,
  fromLabel,
  fromCode,
  toLabel,
  toCode,
  onClose,
  onApply,
}: {
  open: boolean;
  fromLabel: string;
  fromCode: string;
  toLabel: string;
  toCode: string;
  onClose: () => void;
  onApply: (next: {
    fromLabel: string;
    fromCode: string;
    toLabel: string;
    toCode: string;
  }) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const fromInputRef = useRef<HTMLInputElement>(null);
  const toInputRef = useRef<HTMLInputElement>(null);
  const [draftFrom, setDraftFrom] = useState<AirportSelection | null>(null);
  const [draftFromDisplay, setDraftFromDisplay] = useState("");
  const [draftTo, setDraftTo] = useState<AirportSelection | null>(null);
  const [draftToDisplay, setDraftToDisplay] = useState("");
  const [activeField, setActiveField] = useState<"from" | "to" | null>(null);
  const [results, setResults] = useState<AirportResult[]>([]);
  const [showingPopular, setShowingPopular] = useState(false);
  const [searching, setSearching] = useState(false);
  const [noMatch, setNoMatch] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDraftFrom({
      name: fromLabel,
      city: fromLabel,
      country: "",
      iata: fromCode,
    });
    setDraftFromDisplay(fromCode ? `${fromLabel} (${fromCode})` : fromLabel);
    setDraftTo({
      name: toLabel,
      city: toLabel,
      country: "",
      iata: toCode,
    });
    setDraftToDisplay(toCode ? `${toLabel} (${toCode})` : toLabel);
    setActiveField(null);
    setResults([]);
    setNoMatch(false);
  }, [open, fromLabel, fromCode, toLabel, toCode]);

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

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  function selectAirport(airport: AirportResult) {
    const selection = toAirportSelection(airport);
    const display = formatAirportSelection(airport);
    if (activeField === "from") {
      setDraftFrom(selection);
      setDraftFromDisplay(display);
      setActiveField(null);
      setResults([]);
      return;
    }
    setDraftTo(selection);
    setDraftToDisplay(display);
    setActiveField(null);
    setResults([]);
  }

  function applySearch() {
    const nextFromCode = draftFrom?.iata || fromCode;
    const nextToCode = draftTo?.iata || toCode;
    if (!nextFromCode || !nextToCode) return;
    onApply({
      fromLabel: draftFrom?.city || draftFromDisplay || fromLabel,
      fromCode: nextFromCode,
      toLabel: draftTo?.city || draftToDisplay || toLabel,
      toCode: nextToCode,
    });
  }

  if (!open) return null;

  const showResults = searching || results.length > 0 || noMatch;

  return (
    <>
      <button
        type="button"
        className="gf-sheet-backdrop"
        aria-label="Close destination search"
        onClick={onClose}
      />
      <div className="gf-dest-popup" ref={rootRef} role="dialog" aria-label="Search destinations">
      <div className="gf-dest-bar">
        <label className={`gf-dest-field${activeField === "from" ? " is-active" : ""}`}>
          <span>From</span>
          <input
            ref={fromInputRef}
            type="text"
            value={draftFromDisplay}
            placeholder="City or airport"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            onFocus={() => {
              setActiveField("from");
              void runSearch(draftFromDisplay);
            }}
            onChange={(event) => {
              const value = event.target.value;
              setDraftFromDisplay(value);
              setDraftFrom(null);
              setActiveField("from");
              void runSearch(value);
            }}
          />
        </label>
        <label className={`gf-dest-field${activeField === "to" ? " is-active" : ""}`}>
          <span>To</span>
          <input
            ref={toInputRef}
            type="text"
            value={draftToDisplay}
            placeholder="Where to?"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            onFocus={() => {
              setActiveField("to");
              void runSearch(draftToDisplay);
            }}
            onChange={(event) => {
              const value = event.target.value;
              setDraftToDisplay(value);
              setDraftTo(null);
              setActiveField("to");
              void runSearch(value);
            }}
          />
        </label>
        <button
          type="button"
          className="gf-dest-submit"
          aria-label="Search flights"
          disabled={!(draftFrom?.iata || fromCode) || !(draftTo?.iata || toCode)}
          onClick={applySearch}
        >
          <SearchIcon />
        </button>
      </div>

      {showResults ? (
        <div className="gf-dest-panel">
          {searching && results.length === 0 && !noMatch ? (
            <p className="gf-dest-status">Searching…</p>
          ) : null}
          {noMatch ? <p className="gf-dest-status">No airports found.</p> : null}
          {results.length > 0 ? (
            <>
              <p className="gf-dest-results-label">
                {showingPopular
                  ? activeField === "from"
                    ? "Popular departures"
                    : "Popular destinations"
                  : "Matches"}
              </p>
              <ul role="listbox">
                {results.map((airport) => (
                  <li key={airport.iata}>
                    <button type="button" onClick={() => selectAirport(airport)}>
                      <span>
                        <strong>{airport.city}</strong>
                        <small>{airport.name}</small>
                      </span>
                      <em>{airport.iata}</em>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      ) : null}
      </div>
    </>
  );
}

function MetaMenu({
  open,
  onClose,
  children,
  className = "",
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onPointerDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <>
      <button
        type="button"
        className="gf-sheet-backdrop"
        aria-label="Close menu"
        onClick={onClose}
      />
      <div ref={ref} className={`gf-meta-menu${className ? ` ${className}` : ""}`} role="dialog">
        {children}
      </div>
    </>
  );
}

export default function FlightsResultsPage({ search }: { search: FlightsSearchParams }) {
  const router = useRouter();
  const pathname = usePathname();
  const [tab, setTab] = useState<"best" | "cheapest">("best");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openFilter, setOpenFilter] = useState<FilterSection | null>("Stops");
  const [filters, setFilters] = useState<FlightFilters>(DEFAULT_FILTERS);
  const [openMeta, setOpenMeta] = useState<MetaPanel>(null);
  const [routeModalOpen, setRouteModalOpen] = useState(false);

  const [fromLabel, setFromLabel] = useState(search.from || "New York");
  const [toLabel, setToLabel] = useState(search.to || "London");
  const [fromCode, setFromCode] = useState(search.fromCode || "JFK");
  const [toCode, setToCode] = useState(search.toCode || "LHR");
  const [tripType, setTripType] = useState<TripType>(normalizeTrip(search.trip));
  const [departDate, setDepartDate] = useState(search.depart || "");
  const [returnDate, setReturnDate] = useState(search.returnDate || "");
  const [adults, setAdults] = useState(Math.max(1, Number(search.adults || "1") || 1));
  const [children, setChildren] = useState(Math.max(0, Number(search.children || "0") || 0));
  const [cabin, setCabin] = useState<CabinClass>(normalizeCabin(search.cabin));

  const passengers = adults + children;
  const [searching, setSearching] = useState(false);
  const searchSignature = [
    fromCode,
    toCode,
    departDate,
    returnDate,
    tripType,
    adults,
    children,
    cabin,
  ].join("|");
  const skipSearchRefresh = useRef(true);

  useEffect(() => {
    if (skipSearchRefresh.current) {
      skipSearchRefresh.current = false;
      return;
    }
    setSearching(true);
    setFilters(DEFAULT_FILTERS);
    const timer = window.setTimeout(() => setSearching(false), 450);
    return () => window.clearTimeout(timer);
  }, [searchSignature]);

  // One-time emotional onboarding after a logged-in search (host no-ops if done / signed out).
  useEffect(() => {
    const timer = window.setTimeout(() => requestOnboarding(), 700);
    return () => window.clearTimeout(timer);
  }, [searchSignature]);

  function syncUrl(next: {
    from?: string;
    to?: string;
    fromCode?: string;
    toCode?: string;
    trip?: TripType;
    depart?: string;
    returnDate?: string;
    adults?: number;
    children?: number;
    cabin?: CabinClass;
  }) {
    const params = new URLSearchParams();
    const from = next.from ?? fromLabel;
    const to = next.to ?? toLabel;
    const nextFromCode = next.fromCode ?? fromCode;
    const nextToCode = next.toCode ?? toCode;
    const nextTrip = next.trip ?? tripType;
    const nextDepart = next.depart ?? departDate;
    const nextReturn = next.returnDate ?? returnDate;
    const nextAdults = next.adults ?? adults;
    const nextChildren = next.children ?? children;
    const nextCabin = next.cabin ?? cabin;

    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (nextFromCode) params.set("fromCode", nextFromCode);
    if (nextToCode) params.set("toCode", nextToCode);
    if (nextDepart) params.set("depart", nextDepart);
    if (nextTrip === "return" && nextReturn) params.set("return", nextReturn);
    params.set("adults", String(nextAdults));
    params.set("children", String(nextChildren));
    params.set("cabin", nextCabin);
    params.set("trip", nextTrip);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function toggleMeta(panel: MetaPanel) {
    setOpenMeta((current) => (current === panel ? null : panel));
  }

  const airlines = useMemo(
    () => [...new Set(ALL_MOCK_FLIGHTS.map((flight) => flight.airline))].sort(),
    [],
  );

  const connections = useMemo(
    () =>
      [...new Set(ALL_MOCK_FLIGHTS.map((flight) => flight.connectingAirport).filter(Boolean))] as string[],
    [],
  );

  const stopCounts = useMemo(() => {
    const counts = { 0: 0, 1: 0, 2: 0 };
    for (const flight of ALL_MOCK_FLIGHTS) {
      const key = flight.stops > 1 ? 2 : flight.stops;
      counts[key as 0 | 1 | 2] += 1;
    }
    return counts;
  }, []);

  const searchResults = useMemo(
    () =>
      buildSearchResults({
        fromCode,
        toCode,
        tripType,
        adults,
        children,
        cabin,
      }),
    [fromCode, toCode, tripType, adults, children, cabin],
  );

  const filteredFlights = useMemo(
    () => applyFilters(searchResults, filters),
    [searchResults, filters],
  );

  const cheapest = useMemo(() => {
    if (!filteredFlights.length) return 0;
    return Math.min(...filteredFlights.map((flight) => flight.price));
  }, [filteredFlights]);

  const flights = useMemo(() => {
    if (tab === "cheapest") {
      return [...filteredFlights].sort((a, b) => a.price - b.price);
    }
    return filteredFlights;
  }, [filteredFlights, tab]);

  const activeFilterCount = countActiveFilters(filters);

  useEffect(() => {
    if (!filtersOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFiltersOpen(false);
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [filtersOpen]);

  function resetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  return (
    <div className={`gf-page${filtersOpen ? " is-filters-open" : ""}`}>
      {filtersOpen ? (
        <button
          type="button"
          className="gf-filters-backdrop"
          aria-label="Close filters"
          onClick={() => setFiltersOpen(false)}
        />
      ) : null}

      <aside
        id="gf-filters-panel"
        className={`gf-filters-panel${filtersOpen ? " is-open" : ""}`}
        aria-hidden={!filtersOpen}
        aria-label="Flight filters"
      >
        <div className="gf-filters-panel-head">
          <h2>Filters</h2>
          <button
            type="button"
            className="gf-icon-btn"
            aria-label="Close filters"
            onClick={() => setFiltersOpen(false)}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="gf-filters-panel-body">
          {FILTER_SECTIONS.map((section) => {
            const expanded = openFilter === section;
            return (
              <div key={section} className="gf-filter-block">
                <button
                  type="button"
                  className="gf-filter-block-toggle"
                  aria-expanded={expanded}
                  onClick={() => setOpenFilter(expanded ? null : section)}
                >
                  <span>{section}</span>
                  <ChevronDownIcon />
                </button>

                {expanded && section === "Stops" ? (
                  <div className="gf-filter-block-body">
                    {[
                      { value: 0, label: "Nonstop", count: stopCounts[0] },
                      { value: 1, label: "1 stop", count: stopCounts[1] },
                      { value: 2, label: "2+ stops", count: stopCounts[2] },
                    ].map((option) => (
                      <label key={option.value} className="gf-check">
                        <input
                          type="checkbox"
                          checked={filters.stops.includes(option.value)}
                          onChange={() =>
                            setFilters((prev) => ({
                              ...prev,
                              stops: toggleValue(prev.stops, option.value),
                            }))
                          }
                        />
                        <span>
                          {option.label}
                          <em>{option.count}</em>
                        </span>
                      </label>
                    ))}
                  </div>
                ) : null}

                {expanded && section === "Airlines" ? (
                  <div className="gf-filter-block-body">
                    {airlines.map((airline) => (
                      <label key={airline} className="gf-check">
                        <input
                          type="checkbox"
                          checked={filters.airlines.includes(airline)}
                          onChange={() =>
                            setFilters((prev) => ({
                              ...prev,
                              airlines: toggleValue(prev.airlines, airline),
                            }))
                          }
                        />
                        <span>{airline}</span>
                      </label>
                    ))}
                  </div>
                ) : null}

                {expanded && section === "Bags" ? (
                  <div className="gf-filter-block-body">
                    {(Object.keys(BAG_LABELS) as FlightResult["bags"][]).map((bag) => (
                      <label key={bag} className="gf-check">
                        <input
                          type="checkbox"
                          checked={filters.bags.includes(bag)}
                          onChange={() =>
                            setFilters((prev) => ({
                              ...prev,
                              bags: toggleValue(prev.bags, bag),
                            }))
                          }
                        />
                        <span>{BAG_LABELS[bag]}</span>
                      </label>
                    ))}
                  </div>
                ) : null}

                {expanded && section === "Price" ? (
                  <div className="gf-filter-block-body">
                    <label className="gf-check">
                      <input
                        type="radio"
                        name="price-filter"
                        checked={filters.maxPrice == null}
                        onChange={() => setFilters((prev) => ({ ...prev, maxPrice: null }))}
                      />
                      <span>Any price</span>
                    </label>
                    {PRICE_OPTIONS.map((option) => (
                      <label key={option.value} className="gf-check">
                        <input
                          type="radio"
                          name="price-filter"
                          checked={filters.maxPrice === option.value}
                          onChange={() =>
                            setFilters((prev) => ({ ...prev, maxPrice: option.value }))
                          }
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                ) : null}

                {expanded && section === "Times" ? (
                  <div className="gf-filter-block-body">
                    {TIME_OPTIONS.map((option) => (
                      <label key={option.value} className="gf-check">
                        <input
                          type="checkbox"
                          checked={filters.times.includes(option.value)}
                          onChange={() =>
                            setFilters((prev) => ({
                              ...prev,
                              times: toggleValue(prev.times, option.value),
                            }))
                          }
                        />
                        <span>
                          {option.label}
                          <small>{option.hint}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                ) : null}

                {expanded && section === "Emissions" ? (
                  <div className="gf-filter-block-body">
                    <label className="gf-check">
                      <input
                        type="radio"
                        name="emissions-filter"
                        checked={filters.emissions === "any"}
                        onChange={() => setFilters((prev) => ({ ...prev, emissions: "any" }))}
                      />
                      <span>Any emissions</span>
                    </label>
                    <label className="gf-check">
                      <input
                        type="radio"
                        name="emissions-filter"
                        checked={filters.emissions === "good"}
                        onChange={() => setFilters((prev) => ({ ...prev, emissions: "good" }))}
                      />
                      <span>Lower than average only</span>
                    </label>
                  </div>
                ) : null}

                {expanded && section === "Connecting airports" ? (
                  <div className="gf-filter-block-body">
                    {connections.length === 0 ? (
                      <p className="gf-filter-empty">No connecting airports in these results.</p>
                    ) : (
                      connections.map((airport) => (
                        <label key={airport} className="gf-check">
                          <input
                            type="checkbox"
                            checked={filters.connections.includes(airport)}
                            onChange={() =>
                              setFilters((prev) => ({
                                ...prev,
                                connections: toggleValue(prev.connections, airport),
                              }))
                            }
                          />
                          <span>{airport}</span>
                        </label>
                      ))
                    )}
                  </div>
                ) : null}

                {expanded && section === "Duration" ? (
                  <div className="gf-filter-block-body">
                    <label className="gf-check">
                      <input
                        type="radio"
                        name="duration-filter"
                        checked={filters.maxDuration == null}
                        onChange={() => setFilters((prev) => ({ ...prev, maxDuration: null }))}
                      />
                      <span>Any duration</span>
                    </label>
                    {DURATION_OPTIONS.map((option) => (
                      <label key={option.value} className="gf-check">
                        <input
                          type="radio"
                          name="duration-filter"
                          checked={filters.maxDuration === option.value}
                          onChange={() =>
                            setFilters((prev) => ({ ...prev, maxDuration: option.value }))
                          }
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="gf-filters-panel-foot">
          <button type="button" className="gf-filters-reset" onClick={resetFilters}>
            Reset
          </button>
          <button type="button" className="gf-filters-apply" onClick={() => setFiltersOpen(false)}>
            Show {flights.length}
          </button>
        </div>
      </aside>

      <main className="gf-content">
        <section className="gf-route-summary" aria-label="Your trip">
            <div className="gf-route-top">
              <Link href="/metasearch" className="gf-brand" aria-label={`${SITE.name} home`}>
                <img
                  src="/vv-icon-smooth-1x.png"
                  srcSet="/vv-icon-smooth-1x.png 1x, /vv-icon-smooth-2x.png 2x"
                  alt=""
                  width={36}
                  height={24}
                  className="gf-brand-icon"
                  decoding="sync"
                />
              </Link>
            </div>
            <div className="gf-route-meta">
              <div className={`gf-route-airports-wrap${routeModalOpen ? " is-sheet-open" : ""}`}>
                <button
                  type="button"
                  className={`gf-route-airports${routeModalOpen ? " is-open" : ""}`}
                  aria-expanded={routeModalOpen}
                  aria-label={`Change destinations, currently ${fromCode} to ${toCode}`}
                  onClick={() => {
                    setOpenMeta(null);
                    setRouteModalOpen((open) => !open);
                  }}
                >
                  <span className="gf-route-codes">
                    <span>{fromCode}</span>
                    <span className="gf-route-arrow" aria-hidden="true">
                      →
                    </span>
                    <span>{toCode}</span>
                  </span>
                </button>
                <DestinationSearchPopup
                  open={routeModalOpen}
                  fromLabel={fromLabel}
                  fromCode={fromCode}
                  toLabel={toLabel}
                  toCode={toCode}
                  onClose={() => setRouteModalOpen(false)}
                  onApply={(next) => {
                    setFromLabel(next.fromLabel);
                    setFromCode(next.fromCode);
                    setToLabel(next.toLabel);
                    setToCode(next.toCode);
                    syncUrl({
                      from: next.fromLabel,
                      fromCode: next.fromCode,
                      to: next.toLabel,
                      toCode: next.toCode,
                    });
                    setRouteModalOpen(false);
                  }}
                />
              </div>
              <div className={`gf-meta-item${openMeta === "dates" ? " is-sheet-open" : ""}`}>
                <button
                  type="button"
                  className={`gf-meta-pill${openMeta === "dates" ? " is-open" : ""}`}
                  aria-expanded={openMeta === "dates"}
                  onClick={() => toggleMeta("dates")}
                >
                  {formatShortDate(departDate)}
                  {tripType === "return" ? ` – ${formatShortDate(returnDate)}` : ""}
                  <ChevronDownIcon />
                </button>
                <MetaMenu
                  open={openMeta === "dates"}
                  onClose={() => setOpenMeta(null)}
                  className="gf-meta-menu--calendar"
                >
                  <FlightsDatesCalendar
                    tripType={tripType}
                    departDate={departDate}
                    returnDate={returnDate}
                    onApply={(nextDepart, nextReturn) => {
                      setDepartDate(nextDepart);
                      setReturnDate(nextReturn);
                      syncUrl({ depart: nextDepart, returnDate: nextReturn });
                      setOpenMeta(null);
                    }}
                  />
                </MetaMenu>
              </div>

              <div className={`gf-meta-item${openMeta === "trip" ? " is-sheet-open" : ""}`}>
                <button
                  type="button"
                  className={`gf-meta-pill${openMeta === "trip" ? " is-open" : ""}`}
                  aria-expanded={openMeta === "trip"}
                  onClick={() => toggleMeta("trip")}
                >
                  {tripType === "one-way" ? "One way" : "Round trip"}
                  <ChevronDownIcon />
                </button>
                <MetaMenu open={openMeta === "trip"} onClose={() => setOpenMeta(null)}>
                  <div className="gf-meta-options" role="listbox" aria-label="Trip type">
                    {(
                      [
                        { value: "one-way", label: "One way" },
                        { value: "return", label: "Round trip" },
                      ] as const
                    ).map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={tripType === option.value}
                        className={`gf-meta-option${tripType === option.value ? " is-active" : ""}`}
                        onClick={() => {
                          setTripType(option.value);
                          if (option.value === "one-way") {
                            setReturnDate("");
                            syncUrl({ trip: option.value, returnDate: "" });
                          } else {
                            const nextReturn = returnDate || departDate;
                            setReturnDate(nextReturn);
                            syncUrl({ trip: option.value, returnDate: nextReturn });
                          }
                          setOpenMeta(null);
                        }}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </MetaMenu>
              </div>

              <div className={`gf-meta-item${openMeta === "travelers" ? " is-sheet-open" : ""}`}>
                <button
                  type="button"
                  className={`gf-meta-pill${openMeta === "travelers" ? " is-open" : ""}`}
                  aria-expanded={openMeta === "travelers"}
                  onClick={() => toggleMeta("travelers")}
                >
                  {passengers} traveler{passengers === 1 ? "" : "s"}
                  <ChevronDownIcon />
                </button>
                <MetaMenu open={openMeta === "travelers"} onClose={() => setOpenMeta(null)}>
                  <div className="gf-meta-stepper-list">
                    <div className="gf-meta-stepper-row">
                      <div>
                        <strong>Adults</strong>
                        <span>Age 12+</span>
                      </div>
                      <div className="gf-meta-stepper">
                        <button
                          type="button"
                          aria-label="Decrease adults"
                          disabled={adults <= 1}
                          onClick={() => {
                            const next = Math.max(1, adults - 1);
                            setAdults(next);
                            syncUrl({ adults: next });
                          }}
                        >
                          −
                        </button>
                        <span>{adults}</span>
                        <button
                          type="button"
                          aria-label="Increase adults"
                          disabled={adults >= 9}
                          onClick={() => {
                            const next = Math.min(9, adults + 1);
                            setAdults(next);
                            syncUrl({ adults: next });
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="gf-meta-stepper-row">
                      <div>
                        <strong>Children</strong>
                        <span>Age 2–11</span>
                      </div>
                      <div className="gf-meta-stepper">
                        <button
                          type="button"
                          aria-label="Decrease children"
                          disabled={children <= 0}
                          onClick={() => {
                            const next = Math.max(0, children - 1);
                            setChildren(next);
                            syncUrl({ children: next });
                          }}
                        >
                          −
                        </button>
                        <span>{children}</span>
                        <button
                          type="button"
                          aria-label="Increase children"
                          disabled={children >= 8}
                          onClick={() => {
                            const next = Math.min(8, children + 1);
                            setChildren(next);
                            syncUrl({ children: next });
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="gf-meta-done"
                    onClick={() => setOpenMeta(null)}
                  >
                    Done
                  </button>
                </MetaMenu>
              </div>

              <div className={`gf-meta-item${openMeta === "cabin" ? " is-sheet-open" : ""}`}>
                <button
                  type="button"
                  className={`gf-meta-pill${openMeta === "cabin" ? " is-open" : ""}`}
                  aria-expanded={openMeta === "cabin"}
                  onClick={() => toggleMeta("cabin")}
                >
                  {cabinLabel(cabin)}
                  <ChevronDownIcon />
                </button>
                <MetaMenu open={openMeta === "cabin"} onClose={() => setOpenMeta(null)}>
                  <div className="gf-meta-options" role="listbox" aria-label="Cabin class">
                    {CABIN_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={cabin === option.value}
                        className={`gf-meta-option${cabin === option.value ? " is-active" : ""}`}
                        onClick={() => {
                          setCabin(option.value);
                          syncUrl({ cabin: option.value });
                          setOpenMeta(null);
                        }}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </MetaMenu>
              </div>
            </div>
        </section>

        <div className="gf-toolbar">
          <div className="gf-tabs" role="tablist" aria-label="Sort flights">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "best"}
              className={`gf-tab${tab === "best" ? " is-active" : ""}`}
              onClick={() => setTab("best")}
            >
              Best
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "cheapest"}
              className={`gf-tab${tab === "cheapest" ? " is-active" : ""}`}
              onClick={() => setTab("cheapest")}
            >
              Cheapest{filteredFlights.length ? ` ${formatMoney(cheapest)}` : ""}
            </button>
          </div>
          <button
            type="button"
            className={`gf-filter-chip${filtersOpen || activeFilterCount ? " is-active" : ""}`}
            aria-expanded={filtersOpen}
            aria-controls="gf-filters-panel"
            onClick={() => setFiltersOpen((open) => !open)}
          >
            <TuneIcon />
            Filters
            {activeFilterCount > 0 ? <span className="gf-filter-count">{activeFilterCount}</span> : null}
          </button>
        </div>

        <section className="gf-section" aria-label="Flight results">
          <div className="gf-section-head">
            <h2 className="gf-section-title">
              <PlaneIcon size={18} />
              {searching
                ? "Updating flights…"
                : `${flights.length} flight${flights.length === 1 ? "" : "s"}`}
            </h2>
            <p className="gf-section-sub">
              {fromCode} → {toCode}
              {departDate ? ` · ${formatShortDate(departDate)}` : ""}
              {tripType === "return" && returnDate ? ` – ${formatShortDate(returnDate)}` : ""}
              {` · ${cabinLabel(cabin)} · ${passengers} traveler${passengers === 1 ? "" : "s"}`}
            </p>
          </div>
          {searching ? (
            <div className="gf-list gf-list--loading" aria-busy="true">
              {[0, 1, 2].map((item) => (
                <div key={item} className="gf-flight-skeleton" />
              ))}
            </div>
          ) : flights.length ? (
            <div className="gf-list" key={searchSignature}>
              {flights.map((flight) => (
                <FlightRow key={flight.id} flight={flight} />
              ))}
            </div>
          ) : (
            <div className="gf-empty">
              <p>No flights match these filters.</p>
              <button type="button" onClick={resetFilters}>
                Reset filters
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
