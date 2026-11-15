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
  ALERT_CABIN_OPTIONS,
  MAX_ACTIVE_ALERTS,
  createPriceAlert,
  deletePriceAlert,
  formatAlertCabins,
  formatAlertRoute,
  formatMonthWindow,
  formatTargetPrice,
  listPriceAlerts,
  normalizeAlertCabins,
  normalizeTravelMonths,
  sortMonthValues,
  type AlertCabinClass,
  type PriceAlert,
} from "@/lib/price-alerts";
import { getProfileAccess } from "@/lib/membership-access";
import { requestOnboarding } from "@/lib/onboarding";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AirportSelection } from "@/lib/types";
import { useRouter } from "next/navigation";

type AirportFieldKey = "origin" | "destination";

function defaultTravelMonths(): string[] {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + 1);
  return [`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`];
}

function AlertAirportField({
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
          <span>Cabin</span>
          <strong>Business & First</strong>
        </div>
        <div className="landing-alerts-card-row">
          <span>Travel months</span>
          <strong>Apr – May</strong>
        </div>
        <div className="landing-alerts-card-target">
          <span>Your target</span>
          <strong>$2,400</strong>
        </div>
      </div>
      <div className="landing-alerts-ping">
        <span className="landing-alerts-ping-dot" />
        <div>
          <strong>Business fare drop on JFK → LHR</strong>
          <span>Price is now $2,180.</span>
        </div>
      </div>
    </div>
  );
}

function selectionFromPrefill(
  code?: string,
  display?: string,
): { selection: AirportSelection | null; display: string } {
  const iata = code?.trim().toUpperCase();
  if (!iata) {
    return { selection: null, display: display?.trim() || "" };
  }
  const label = display?.trim() || iata;
  const city = label.replace(/\s*\([A-Z]{3}\)\s*$/, "").trim() || iata;
  return {
    selection: {
      name: label,
      city,
      country: "",
      iata,
    },
    display: label.includes("(") ? label : `${city} (${iata})`,
  };
}

function parsePrefillCabins(value?: string): AlertCabinClass[] {
  if (!value?.trim()) return ["business", "first"];
  return normalizeAlertCabins(
    value
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean),
  );
}

function parsePrefillMonths(value?: string): string[] {
  if (!value?.trim()) return defaultTravelMonths();
  const parsed = normalizeTravelMonths(
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  );
  return parsed.length > 0 ? parsed : defaultTravelMonths();
}

export default function AlertsPanel({
  initialRoute,
}: {
  initialRoute?: {
    from?: string;
    to?: string;
    fromCode?: string;
    toCode?: string;
    cabins?: string;
    months?: string;
  };
} = {}) {
  const router = useRouter();
  const prefilledOrigin = selectionFromPrefill(initialRoute?.fromCode, initialRoute?.from);
  const prefilledDestination = selectionFromPrefill(
    initialRoute?.toCode,
    initialRoute?.to,
  );
  const prefilledCabins = parsePrefillCabins(initialRoute?.cabins);
  const prefilledMonths = parsePrefillMonths(initialRoute?.months);

  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [openAirport, setOpenAirport] = useState<AirportFieldKey | null>(null);
  const [confirmAlert, setConfirmAlert] = useState<PriceAlert | null>(null);

  const [origin, setOrigin] = useState<AirportSelection | null>(prefilledOrigin.selection);
  const [originDisplay, setOriginDisplay] = useState(prefilledOrigin.display);
  const [destination, setDestination] = useState<AirportSelection | null>(
    prefilledDestination.selection,
  );
  const [destinationDisplay, setDestinationDisplay] = useState(prefilledDestination.display);
  const [travelMonths, setTravelMonths] = useState<string[]>(prefilledMonths);
  const [cabinClasses, setCabinClasses] = useState<AlertCabinClass[]>(prefilledCabins);
  const [targetPrice, setTargetPrice] = useState("");
  const priceInputRef = useRef<HTMLInputElement>(null);

  const minMonth = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }, []);

  const activeAlerts = alerts.filter((alert) => alert.status === "watching");
  const watchingCount = activeAlerts.length;
  const atActiveLimit = watchingCount >= MAX_ACTIVE_ALERTS;
  const hasPrefill = Boolean(prefilledOrigin.selection?.iata && prefilledDestination.selection?.iata);

  const resetForm = () => {
    setOrigin(null);
    setOriginDisplay("");
    setDestination(null);
    setDestinationDisplay("");
    setTravelMonths(defaultTravelMonths());
    setCabinClasses(["business", "first"]);
    setTargetPrice("");
    setOpenAirport(null);
    setError(null);
  };

  function toggleCabin(cabin: AlertCabinClass) {
    setCabinClasses((prev) => {
      if (prev.includes(cabin)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== cabin);
      }
      return ALERT_CABIN_OPTIONS.map((option) => option.value).filter(
        (value) => value === cabin || prev.includes(value),
      );
    });
  }

  useEffect(() => {
    // Clear any leftover body scroll lock from the search widget / month modal.
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
    document.body.classList.remove("alerts-month-modal-open");
    document.documentElement.classList.remove("alerts-month-modal-open");
  }, []);

  useEffect(() => {
    if (!confirmAlert) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setConfirmAlert(null);
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [confirmAlert]);

  useEffect(() => {
    if (!hasPrefill) return;
    const timer = window.setTimeout(() => {
      priceInputRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [hasPrefill]);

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
    if (atActiveLimit) return;

    const price = Number(targetPrice);
    if (!origin?.iata || !destination?.iata) {
      setError("Choose a departure and destination.");
      return;
    }
    if (travelMonths.length === 0) {
      setError("Pick at least one travel month.");
      return;
    }
    if (cabinClasses.length === 0) {
      setError("Choose Business, First, or both.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a target price.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setError("Sign in to continue.");
        setSaving(false);
        return;
      }

      const access = await getProfileAccess(supabase, user.id);

      if (access.isPremium) {
        const created = await createPriceAlert(supabase, user.id, {
          originIata: origin.iata,
          originDisplay: originDisplay || origin.name || origin.iata,
          destinationIata: destination.iata,
          destinationDisplay: destinationDisplay || destination.name || destination.iata,
          cabinClasses,
          travelMonths,
          targetPrice: price,
          currency: "USD",
        });
        setAlerts((prev) => [created, ...prev]);
        setConfirmAlert(created);
        resetForm();
        setSaving(false);
        return;
      }

      if (!access.onboardingCompleted) {
        requestOnboarding({ reason: "alert" });
        setSaving(false);
        return;
      }

      // Keep saving=true until paywall mounts so the form stays locked.
      router.replace("/paywall");
    } catch (err) {
      setError("Something went wrong. Try again.");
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
      {confirmAlert ? (
        <div className="alerts-confirm" role="presentation">
          <button
            type="button"
            className="alerts-confirm-backdrop"
            aria-label="Close"
            onClick={() => setConfirmAlert(null)}
          />
          <div
            className="alerts-confirm-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="alerts-confirm-title"
          >
            <button
              type="button"
              className="alerts-confirm-close"
              aria-label="Close"
              onClick={() => setConfirmAlert(null)}
            >
              ×
            </button>
            <p id="alerts-confirm-title" className="alerts-confirm-title">
              Alert set
            </p>
            <p className="alerts-confirm-route">{formatAlertRoute(confirmAlert)}</p>
            <dl className="alerts-confirm-meta">
              <div>
                <dt>Cabin</dt>
                <dd>{formatAlertCabins(confirmAlert.cabin_classes)}</dd>
              </div>
              <div>
                <dt>Travel</dt>
                <dd>
                  {formatMonthWindow(
                    confirmAlert.window_start,
                    confirmAlert.window_end,
                    confirmAlert.travel_months,
                  )}
                </dd>
              </div>
              <div>
                <dt>Target</dt>
                <dd>
                  {formatTargetPrice(Number(confirmAlert.target_price), confirmAlert.currency)}
                </dd>
              </div>
            </dl>
            <p className="alerts-confirm-note">
              We’ll email you when a fare matches your target.
            </p>
          </div>
        </div>
      ) : null}

      <section className="landing-hero landing-hero--shell landing-alerts-page" aria-label="Create alert">
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <p className="landing-hero-sub">
              Watch Business and First Class fares on your route, set a target, and get notified when
              prices drop.
            </p>
          </div>

          <div className="alerts-panel">
            <div className="alerts-layout">
              <form className="landing-alerts-card alerts-card alerts-card--form" onSubmit={(event) => void onCreate(event)}>
                <div className="landing-alerts-card-top">
                  <span className="landing-alerts-route alerts-form-title">Create alert</span>
                  <span className="landing-alerts-live">Watching</span>
                </div>

                <div className="alerts-route-row">
                  <AlertAirportField
                    fieldKey="origin"
                    label="From"
                    placeholder="City or airport"
                    display={originDisplay}
                    open={openAirport === "origin"}
                    excludeIata={destination?.iata}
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
                    excludeIata={origin?.iata}
                    onOpen={() => setOpenAirport("destination")}
                    onClose={() => setOpenAirport(null)}
                    onChange={(selection, display) => {
                      setDestination(selection);
                      setDestinationDisplay(display);
                    }}
                  />
                </div>

                <div className="alerts-field alerts-field--cabins">
                  <span className="alerts-field-label">Cabin class</span>
                  <div className="alerts-cabin-toggles" role="group" aria-label="Cabin class">
                    {ALERT_CABIN_OPTIONS.map((option) => {
                      const selected = cabinClasses.includes(option.value);
                      return (
                        <button
                          key={option.value}
                          type="button"
                          className={`alerts-cabin-toggle${selected ? " is-selected" : ""}`}
                          aria-pressed={selected}
                          onClick={() => toggleCabin(option.value)}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="alerts-cabin-hint">Select one or both premium cabins.</p>
                </div>

                <AlertMonthRangeField
                  months={travelMonths}
                  minMonth={minMonth}
                  onChange={(nextMonths) => {
                    setTravelMonths(sortMonthValues(nextMonths));
                  }}
                />

                <label className="alerts-field alerts-field--target">
                  <span className="alerts-field-label">Your target price</span>
                  <div className="alerts-price-wrap">
                    <span aria-hidden="true">$</span>
                    <input
                      ref={priceInputRef}
                      className="alerts-field-input alerts-field-input--price"
                      type="number"
                      inputMode="decimal"
                      min={1}
                      step={1}
                      placeholder="2400"
                      value={targetPrice}
                      onChange={(event) => {
                        setTargetPrice(event.target.value);
                        if (error) setError(null);
                      }}
                    />
                  </div>
                </label>

                {error ? <p className="alerts-form-error">{error}</p> : null}

                <button type="submit" className="alerts-submit" disabled={saving || atActiveLimit}>
                  {saving ? "Saving…" : atActiveLimit ? "Limit reached" : "Set alert"}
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
                : `${watchingCount} of ${MAX_ACTIVE_ALERTS} active ${watchingCount === 1 ? "alert" : "alerts"}`}
            </p>
          </div>

          {listError ? <p className="alerts-form-error">{listError}</p> : null}

          {!loading && activeAlerts.length === 0 ? (
            <div className="alerts-active-empty">
              <p>No active alerts yet.</p>
              <span>Set one above and it will show up here. We’ll email you when the price drops.</span>
            </div>
          ) : null}

          {!loading && activeAlerts.length > 0 ? (
            <div className="alerts-list">
              {activeAlerts.map((alert) => (
                <article key={alert.id} className="alerts-row alerts-card alerts-card--active">
                  <div className="alerts-row-main">
                    <div className="alerts-row-route-block">
                      <span className="alerts-row-route">{formatAlertRoute(alert)}</span>
                      <span className="alerts-row-status">Watching</span>
                    </div>
                    <dl className="alerts-row-meta">
                      <div className="alerts-row-meta-item">
                        <dt>Cabin</dt>
                        <dd>{formatAlertCabins(alert.cabin_classes)}</dd>
                      </div>
                      <div className="alerts-row-meta-item">
                        <dt>Travel</dt>
                        <dd>
                          {formatMonthWindow(
                            alert.window_start,
                            alert.window_end,
                            alert.travel_months,
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="alerts-row-aside">
                    <div className="alerts-row-target">
                      <span>Target</span>
                      <strong>{formatTargetPrice(Number(alert.target_price), alert.currency)}</strong>
                    </div>
                    <button
                      type="button"
                      className="alerts-remove-btn"
                      disabled={deletingId === alert.id}
                      onClick={() => void onDelete(alert.id)}
                      aria-label={`Delete alert ${formatAlertRoute(alert)}`}
                    >
                      {deletingId === alert.id ? "Removing…" : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
