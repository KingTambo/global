"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  formatAirportCodes,
  formatAirportSelection,
  getPopularAirports,
  searchAirports,
  toAirportSelection,
  type AirportResult,
} from "@/lib/airport-search";
import AlertMonthRangeField from "@/components/alerts/AlertMonthRangeField";
import {
  deletePriceAlert,
  formatAlertRoute,
  formatMonthWindow,
  formatTargetPrice,
  listPriceAlerts,
  type PriceAlert,
} from "@/lib/price-alerts";
import { getOnboardingCompleted, requestOnboarding } from "@/lib/onboarding";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AirportSelection } from "@/lib/types";

type AirportFieldKey = "origin" | "destination";

function defaultMonthStart(): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function defaultMonthEnd(): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + 2);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function AlertAirportField({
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

  const showPanel = open && !searching && (results.length > 0 || noMatch);

  return (
    <label
      ref={wrapRef}
      className={`alerts-field alerts-field--airport${open ? " is-open" : ""}`}
    >
      <span className="alerts-field-label">{label}</span>
      <input
        className="alerts-field-input"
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

      {showPanel && results.length > 0 ? (
        <ul
          className="landing-airport-panel alerts-airport-panel"
          role="listbox"
          aria-label={showingPopular ? "Popular airports" : undefined}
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
        <div className="landing-airport-panel landing-airport-panel--empty alerts-airport-panel">
          <p>No airports found</p>
        </div>
      ) : null}
    </label>
  );
}

function ExamplePreview() {
  return (
    <div className="alerts-preview" aria-hidden="true">
      <div className="landing-alerts-card alerts-card alerts-card--example">
        <div className="landing-alerts-card-top">
          <span className="landing-alerts-route">JFK → LHR</span>
          <span className="landing-alerts-live">Example</span>
        </div>
        <div className="landing-alerts-card-row">
          <span>Travel window</span>
          <strong>Apr – May</strong>
        </div>
        <div className="landing-alerts-card-target">
          <span>Your target</span>
          <strong>$420</strong>
        </div>
      </div>
      <div className="landing-alerts-ping">
        <span className="landing-alerts-ping-dot" />
        <div>
          <strong>Price drop on JFK → LHR</strong>
          <span>Price is now $409.</span>
        </div>
      </div>
    </div>
  );
}

export default function AlertsPanel() {
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [openAirport, setOpenAirport] = useState<AirportFieldKey | null>(null);

  const [origin, setOrigin] = useState<AirportSelection | null>(null);
  const [originDisplay, setOriginDisplay] = useState("");
  const [destination, setDestination] = useState<AirportSelection | null>(null);
  const [destinationDisplay, setDestinationDisplay] = useState("");
  const [windowStart, setWindowStart] = useState(defaultMonthStart);
  const [windowEnd, setWindowEnd] = useState(defaultMonthEnd);
  const [targetPrice, setTargetPrice] = useState("");

  const minMonth = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }, []);

  const watchingCount = alerts.filter((alert) => alert.status === "watching").length;

  const resetForm = () => {
    setOrigin(null);
    setOriginDisplay("");
    setDestination(null);
    setDestinationDisplay("");
    setWindowStart(defaultMonthStart());
    setWindowEnd(defaultMonthEnd());
    setTargetPrice("");
    setOpenAirport(null);
    setError(null);
  };

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setListError(null);
      try {
        const supabase = createSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          if (!cancelled) setAlerts([]);
          return;
        }
        const rows = await listPriceAlerts(supabase, user.id);
        if (!cancelled) setAlerts(rows);
      } catch {
        if (!cancelled) setListError("Couldn’t load alerts.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    if (saving) return;

    const price = Number(targetPrice);
    if (!origin?.iata || !destination?.iata) {
      setError("Choose a departure and destination.");
      return;
    }
    if (!windowStart || !windowEnd || windowEnd < windowStart) {
      setError("Pick a valid travel window.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a target price.");
      return;
    }

    // Never create/activate an alert — form only opens onboarding.
    setSaving(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setError("Sign in to continue.");
        return;
      }

      let onboardingDone = false;
      try {
        onboardingDone = await getOnboardingCompleted(supabase, user.id);
      } catch {
        onboardingDone = false;
      }

      resetForm();
      if (!onboardingDone) {
        window.setTimeout(() => requestOnboarding({ reason: "alert" }), 200);
      }
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(alertId: string) {
    if (deletingId) return;
    setDeletingId(alertId);
    setListError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      await deletePriceAlert(supabase, user.id, alertId);
      setAlerts((prev) => prev.filter((row) => row.id !== alertId));
    } catch {
      setListError("Couldn’t remove that alert.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <section className="landing-hero landing-hero--shell landing-alerts-page" aria-label="Create alert">
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <p className="landing-hero-sub">Pick a route, set a price, get notified when fares drop.</p>
          </div>

          <div className="alerts-panel">
            <div className="alerts-layout">
              <form className="landing-alerts-card alerts-card alerts-card--form" onSubmit={(event) => void onCreate(event)}>
                <div className="landing-alerts-card-top">
                  <span className="landing-alerts-route alerts-form-title">New alert</span>
                  <span className="landing-alerts-live">Watching</span>
                </div>

                <div className="alerts-route-row">
                  <AlertAirportField
                    fieldKey="origin"
                    label="From"
                    placeholder="City or airport"
                    display={originDisplay}
                    open={openAirport === "origin"}
                    onOpen={() => setOpenAirport("origin")}
                    onClose={() => setOpenAirport(null)}
                    onChange={(selection, display) => {
                      setOrigin(selection);
                      setOriginDisplay(display);
                    }}
                  />
                  <span className="alerts-route-arrow" aria-hidden="true">
                    →
                  </span>
                  <AlertAirportField
                    fieldKey="destination"
                    label="To"
                    placeholder="City or airport"
                    display={destinationDisplay}
                    open={openAirport === "destination"}
                    onOpen={() => setOpenAirport("destination")}
                    onClose={() => setOpenAirport(null)}
                    onChange={(selection, display) => {
                      setDestination(selection);
                      setDestinationDisplay(display);
                    }}
                  />
                </div>

                <AlertMonthRangeField
                  start={windowStart}
                  end={windowEnd}
                  minMonth={minMonth}
                  onChange={(nextStart, nextEnd) => {
                    setWindowStart(nextStart);
                    setWindowEnd(nextEnd);
                  }}
                />

                <label className="alerts-field alerts-field--target">
                  <span className="alerts-field-label">Target price</span>
                  <div className="alerts-price-wrap">
                    <span aria-hidden="true">$</span>
                    <input
                      className="alerts-field-input alerts-field-input--price"
                      type="number"
                      inputMode="decimal"
                      min={1}
                      step={1}
                      placeholder="420"
                      value={targetPrice}
                      onChange={(event) => setTargetPrice(event.target.value)}
                    />
                  </div>
                </label>

                {error ? <p className="alerts-form-error">{error}</p> : null}

                <button type="submit" className="alerts-submit" disabled={saving}>
                  {saving ? "Saving…" : "Set alert"}
                </button>
              </form>

              <ExamplePreview />
            </div>
          </div>
        </div>
      </section>

      <section id="active-alerts" className="alerts-active-section" aria-label="Active alerts">
        <div className="alerts-active-inner">
          <div className="alerts-active-header">
            <div>
              <p className="landing-alerts-eyebrow">Active alerts</p>
              <h2 className="alerts-active-title">Routes you’re watching</h2>
            </div>
            <p className="alerts-active-count">
              {loading
                ? "Loading…"
                : `${watchingCount} active ${watchingCount === 1 ? "alert" : "alerts"}`}
            </p>
          </div>

          {listError ? <p className="alerts-form-error">{listError}</p> : null}

          {!loading && alerts.length === 0 ? (
            <div className="alerts-active-empty">
              <p>No active alerts yet.</p>
              <span>Set one above and it will show up here. We’ll email you when the price drops.</span>
            </div>
          ) : null}

          {!loading && alerts.length > 0 ? (
            <div className="alerts-list">
              {alerts.map((alert) => (
                <article key={alert.id} className="landing-alerts-card alerts-card alerts-card--active">
                  <div className="landing-alerts-card-top">
                    <span className="landing-alerts-route">{formatAlertRoute(alert)}</span>
                    <span className="landing-alerts-live">
                      {alert.status === "watching" ? "Watching" : alert.status}
                    </span>
                  </div>
                  <div className="landing-alerts-card-row">
                    <span>Travel window</span>
                    <strong>{formatMonthWindow(alert.window_start, alert.window_end)}</strong>
                  </div>
                  <div className="landing-alerts-card-target">
                    <span>Your target</span>
                    <strong>{formatTargetPrice(Number(alert.target_price), alert.currency)}</strong>
                  </div>
                  <button
                    type="button"
                    className="alerts-remove-btn"
                    disabled={deletingId === alert.id}
                    onClick={() => void onDelete(alert.id)}
                  >
                    {deletingId === alert.id ? "Removing…" : "Delete"}
                  </button>
                </article>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
