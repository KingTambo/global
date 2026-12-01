"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LandingDatePanel } from "@/components/landing/LandingDatePanel";
import { LandingFboField } from "@/components/landing/LandingFboField";
import { PRIVATE_TERMINALS, type PrivateTerminal } from "@/lib/private-terminals";

type OpenPanel = "origin" | "destination" | "passengers" | "date" | null;
type SearchStep = "route" | "details";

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
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2.2" />
      <path d="M16.5 16.5 21 21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19 12H6.5M11 6.5 5.5 12 11 17.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function PassengersIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M3.5 19c.6-3 2.8-4.5 5.5-4.5S14.4 16 15 19"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="17" cy="9" r="2.2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 14.5c1.8.2 3.2 1.2 3.8 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function formatDepartureDate(value: string) {
  if (!value) return "";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

/** Homepage semi-private route search — FBO, date, and passengers. */
export default function LandingSignInSearch() {
  const router = useRouter();
  const [step, setStep] = useState<SearchStep>("route");
  const [origin, setOrigin] = useState<PrivateTerminal | null>(null);
  const [destination, setDestination] = useState<PrivateTerminal | null>(null);
  const [departureDate, setDepartureDate] = useState("");
  const [passengers, setPassengers] = useState(1);
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const passengersRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);

  const minDate = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const canContinue = Boolean(origin && destination);
  const canSearch = Boolean(origin && destination && departureDate);
  const dateDisplay = formatDepartureDate(departureDate);

  useEffect(() => {
    if (openPanel !== "passengers" && openPanel !== "date") return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (openPanel === "passengers" && passengersRef.current?.contains(target)) return;
      if (openPanel === "date" && dateRef.current?.contains(target)) return;
      setOpenPanel(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [openPanel]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setOpenPanel(null);

    if (step === "route") {
      if (!canContinue) return;
      setStep("details");
      return;
    }

    if (!canSearch || !origin || !destination) return;

    const params = new URLSearchParams({
      from: origin.code,
      to: destination.code,
      date: departureDate,
      passengers: String(passengers),
    });
    router.push(`/search?${params.toString()}`);
  }

  return (
    <form
      className="landing-search"
      aria-label="Search semi-private flights"
      onSubmit={onSubmit}
    >
      <div className="landing-search-bar landing-search-bar--stepped">
        {step === "route" ? (
          <>
            <div className="landing-route-fields">
              <LandingFboField
                fieldKey="origin"
                label="Departure"
                placeholder="Private Terminal / FBO"
                terminals={PRIVATE_TERMINALS}
                selected={origin}
                open={openPanel === "origin"}
                excludeCode={destination?.code}
                onOpen={() => setOpenPanel("origin")}
                onClose={() => setOpenPanel(null)}
                onChange={(terminal) => {
                  setOrigin(terminal);
                  window.setTimeout(() => setOpenPanel("destination"), 0);
                }}
              />
              <LandingFboField
                fieldKey="destination"
                label="Destination"
                placeholder="Private Terminal / FBO"
                terminals={PRIVATE_TERMINALS}
                selected={destination}
                open={openPanel === "destination"}
                excludeCode={origin?.code}
                onOpen={() => setOpenPanel("destination")}
                onClose={() => setOpenPanel(null)}
                onChange={(terminal) => {
                  setDestination(terminal);
                  setOpenPanel(null);
                }}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary landing-search-btn"
              aria-label="Continue"
              disabled={!canContinue}
            >
              <ArrowIcon />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="landing-search-back"
              aria-label="Back to route"
              onClick={() => {
                setOpenPanel(null);
                setStep("route");
              }}
            >
              <BackIcon />
            </button>

            <div
              ref={dateRef}
              className={`landing-search-field landing-search-field--date${
                openPanel === "date" ? " is-open" : ""
              }`}
            >
              <button
                type="button"
                className="landing-cabin-trigger"
                aria-label="Departure Date"
                aria-expanded={openPanel === "date"}
                aria-haspopup="dialog"
                onClick={() =>
                  setOpenPanel((current) => (current === "date" ? null : "date"))
                }
              >
                <span className="landing-search-icon" aria-hidden="true">
                  <CalendarIcon />
                </span>
                <span className="landing-search-content">
                  <span className="landing-search-label">Departure Date</span>
                  <span
                    className={`landing-search-input${dateDisplay ? "" : " is-placeholder"}`}
                  >
                    {dateDisplay || "Select date"}
                  </span>
                </span>
              </button>
              {openPanel === "date" ? (
                <LandingDatePanel
                  value={departureDate}
                  minDate={minDate}
                  onSelect={(isoDate) => {
                    setDepartureDate(isoDate);
                    setOpenPanel(null);
                  }}
                />
              ) : null}
              <input type="hidden" name="departureDate" value={departureDate} required={false} />
            </div>

            <div
              ref={passengersRef}
              className={`landing-search-field landing-search-field--passengers${
                openPanel === "passengers" ? " is-open" : ""
              }`}
            >
              <button
                type="button"
                className="landing-cabin-trigger"
                aria-expanded={openPanel === "passengers"}
                aria-haspopup="listbox"
                onClick={() =>
                  setOpenPanel((current) => (current === "passengers" ? null : "passengers"))
                }
              >
                <span className="landing-search-icon" aria-hidden="true">
                  <PassengersIcon />
                </span>
                <span className="landing-search-content">
                  <span className="landing-search-label">Passengers</span>
                  <span className="landing-search-input">
                    {passengers} {passengers === 1 ? "Passenger" : "Passengers"}
                  </span>
                </span>
              </button>
              {openPanel === "passengers" ? (
                <ul className="landing-cabin-panel" role="listbox" aria-label="Passengers 1–6">
                  {[1, 2, 3, 4, 5, 6].map((count) => (
                    <li key={count}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={passengers === count}
                        className={passengers === count ? "is-active" : undefined}
                        onClick={() => {
                          setPassengers(count);
                          setOpenPanel(null);
                        }}
                      >
                        {count} {count === 1 ? "Passenger" : "Passengers"}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <button
              type="submit"
              className="btn btn-primary landing-search-btn"
              aria-label="Search Semi-Private Flights"
              disabled={!canSearch}
            >
              <SearchIcon />
            </button>
          </>
        )}
      </div>
    </form>
  );
}
