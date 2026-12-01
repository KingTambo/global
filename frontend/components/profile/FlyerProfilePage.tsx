"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { buildSearchHref } from "@/lib/search-params";
import { routeLabel } from "@/lib/flyer-profile";
import { useFlyerProfile } from "./FlyerProfileContext";

type ProfileTab = "details" | "payment" | "routes" | "trips" | "preferences";

const TABS: { id: ProfileTab; label: string }[] = [
  { id: "details", label: "Passenger" },
  { id: "payment", label: "Payment" },
  { id: "routes", label: "Routes" },
  { id: "trips", label: "Trips" },
  { id: "preferences", label: "Prefs" },
];

function todayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function FlyerProfilePage() {
  const {
    profile,
    updatePassenger,
    updatePayment,
    updatePreferences,
    savePassengerDetails,
    removeSavedRoute,
  } = useFlyerProfile();
  const [tab, setTab] = useState<ProfileTab>("details");
  const [boardingTripId, setBoardingTripId] = useState<string | null>(null);
  const router = useRouter();

  const boardingTrip = profile.trips.find((trip) => trip.id === boardingTripId) ?? null;

  return (
    <div className="flyer-profile-page">
      <div className="flyer-profile-page-inner">
        <header className="flyer-profile-header">
          <div>
            <h1 className="flyer-profile-title">Flyer Profile</h1>
            <p className="flyer-profile-subtitle">
              One account across all semi-private operators
            </p>
          </div>
        </header>

        <nav className="flyer-profile-tabs" aria-label="Profile sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={
                tab === item.id
                  ? "flyer-profile-tab flyer-profile-tab--active"
                  : "flyer-profile-tab"
              }
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flyer-profile-body">
          {tab === "details" ? (
            <section className="flyer-profile-section">
              <div className="flyer-profile-section-head">
                <h2>Passenger details</h2>
                {profile.passenger.oneClickReady ? (
                  <span className="flyer-profile-badge">One-Click Booking Ready</span>
                ) : (
                  <span className="flyer-profile-badge flyer-profile-badge--muted">
                    Complete details
                  </span>
                )}
              </div>
              <div className="flyer-profile-form">
                <label>
                  Full name
                  <input
                    value={profile.passenger.fullName}
                    onChange={(e) => updatePassenger({ fullName: e.target.value })}
                  />
                </label>
                <label>
                  Date of birth
                  <input
                    type="date"
                    value={profile.passenger.dateOfBirth}
                    onChange={(e) => updatePassenger({ dateOfBirth: e.target.value })}
                  />
                </label>
                <label>
                  Nationality
                  <input
                    value={profile.passenger.nationality}
                    onChange={(e) => updatePassenger({ nationality: e.target.value })}
                  />
                </label>
                <label>
                  Passport number
                  <input
                    value={profile.passenger.passportNumber}
                    onChange={(e) => updatePassenger({ passportNumber: e.target.value })}
                  />
                </label>
                <label>
                  Passport expiry
                  <input
                    type="date"
                    value={profile.passenger.passportExpiry}
                    onChange={(e) => updatePassenger({ passportExpiry: e.target.value })}
                  />
                </label>
                <label>
                  Known Traveler / TSA PreCheck
                  <input
                    value={profile.passenger.knownTravelerNumber}
                    onChange={(e) =>
                      updatePassenger({ knownTravelerNumber: e.target.value })
                    }
                  />
                </label>
              </div>
              <button
                type="button"
                className="flyer-profile-primary"
                onClick={savePassengerDetails}
              >
                Save details
              </button>
            </section>
          ) : null}

          {tab === "payment" ? (
            <section className="flyer-profile-section">
              <h2>Saved payment method</h2>
              <div className="flyer-profile-card-preview" aria-label="Saved card">
                <span className="flyer-profile-card-brand">{profile.payment.brand}</span>
                <strong>•••• {profile.payment.last4}</strong>
                <span>Expires {profile.payment.expiry}</span>
              </div>
              <label className="flyer-profile-toggle">
                <input
                  type="checkbox"
                  checked={profile.payment.instantCheckout}
                  onChange={(e) =>
                    updatePayment({ instantCheckout: e.target.checked })
                  }
                />
                <span>Instant Checkout across JSX, Aero, Blade &amp; Tradewind</span>
              </label>
            </section>
          ) : null}

          {tab === "routes" ? (
            <section className="flyer-profile-section">
              <h2>Saved routes</h2>
              <ul className="flyer-profile-list">
                {profile.savedRoutes.map((route) => (
                  <li key={route.id} className="flyer-profile-list-item">
                    <div>
                      <strong>{routeLabel(route)}</strong>
                      <span>
                        {route.fromCode} → {route.toCode}
                      </span>
                    </div>
                    <div className="flyer-profile-list-actions">
                      <button
                        type="button"
                        className="flyer-profile-secondary"
                        onClick={() => {
                          router.push(
                            buildSearchHref({
                              from: route.fromCode,
                              to: route.toCode,
                              date: todayIsoDate(),
                              passengers: 1,
                            }),
                          );
                        }}
                      >
                        Search
                      </button>
                      <button
                        type="button"
                        className="flyer-profile-ghost"
                        onClick={() => removeSavedRoute(route.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {tab === "trips" ? (
            <section className="flyer-profile-section">
              <h2>Upcoming trips</h2>
              <ul className="flyer-profile-list">
                {profile.trips.map((trip) => (
                  <li key={trip.id} className="flyer-profile-list-item flyer-profile-trip">
                    <div>
                      <strong>
                        {trip.operator} · {trip.fromCode} → {trip.toCode}
                      </strong>
                      <span>{trip.fbo}</span>
                      <span>
                        {trip.date} · {trip.time}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="flyer-profile-secondary"
                      onClick={() => setBoardingTripId(trip.id)}
                    >
                      View Boarding Pass
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {tab === "preferences" ? (
            <section className="flyer-profile-section">
              <h2>Preferences</h2>
              <p className="flyer-profile-label">Seat preference</p>
              <div className="flyer-profile-pills" role="group" aria-label="Seat preference">
                {(["window", "solo"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={
                      profile.preferences.seatPreference === option
                        ? "flyer-profile-pill flyer-profile-pill--active"
                        : "flyer-profile-pill"
                    }
                    onClick={() => updatePreferences({ seatPreference: option })}
                  >
                    {option === "window" ? "Window" : "Solo"}
                  </button>
                ))}
              </div>
              <label className="flyer-profile-toggle">
                <input
                  type="checkbox"
                  checked={profile.preferences.chauffeurTransfer}
                  onChange={(e) =>
                    updatePreferences({ chauffeurTransfer: e.target.checked })
                  }
                />
                <span>Chauffeur transfer</span>
              </label>
              <label>
                Cabin notes
                <textarea
                  rows={3}
                  value={profile.preferences.cabinNotes}
                  onChange={(e) => updatePreferences({ cabinNotes: e.target.value })}
                />
              </label>
            </section>
          ) : null}
        </div>
      </div>

      {boardingTrip ? (
        <div className="flyer-boarding-root" role="presentation">
          <button
            type="button"
            className="flyer-profile-backdrop"
            aria-label="Close boarding pass"
            onClick={() => setBoardingTripId(null)}
          />
          <div className="flyer-boarding-sheet" role="dialog" aria-modal="true">
            <h3>Boarding pass preview</h3>
            <p>
              <strong>
                {boardingTrip.operator} · {boardingTrip.fromCode} → {boardingTrip.toCode}
              </strong>
            </p>
            <p>{boardingTrip.fbo}</p>
            <p>
              {boardingTrip.date} · {boardingTrip.time}
            </p>
            <p className="flyer-boarding-note">{boardingTrip.boardingPassPreview}</p>
            <button
              type="button"
              className="flyer-profile-primary"
              onClick={() => setBoardingTripId(null)}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
