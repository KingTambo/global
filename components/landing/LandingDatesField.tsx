"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  addMonths,
  formatHeroShortDate,
  getTodayIso,
  isoFromLocalDate,
  isPastDate,
  parseIsoToLocalDate,
  startOfMonth,
} from "@/lib/dates";

export type LandingTripType = "one-way" | "return";
type DateTarget = "departure" | "return";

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

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 3.5V7M16 3.5V7M3.5 10h17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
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

export function LandingTripTypeField({
  tripType,
  onChange,
}: {
  tripType: LandingTripType;
  onChange: (tripType: LandingTripType) => void;
}) {
  return (
    <div className="landing-trip-toggle landing-trip-toggle--inline" role="group" aria-label="Trip type">
      <button
        type="button"
        className={`landing-trip-toggle-btn${tripType === "one-way" ? " is-active" : ""}`}
        onClick={() => onChange("one-way")}
      >
        One way
      </button>
      <button
        type="button"
        className={`landing-trip-toggle-btn${tripType === "return" ? " is-active" : ""}`}
        onClick={() => onChange("return")}
      >
        Return
      </button>
    </div>
  );
}

function DateSlot({
  label,
  value,
  placeholder,
  active,
  onOpen,
}: {
  label: string;
  value: string;
  placeholder: string;
  active: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      className={`landing-search-field landing-search-field--date-slot${active ? " is-open" : ""}`}
      aria-expanded={active}
      aria-haspopup="dialog"
      onClick={onOpen}
    >
      <span className="landing-search-icon" aria-hidden="true">
        <CalendarIcon />
      </span>
      <span className="landing-search-content">
        <span className="landing-search-label">{label}</span>
        <span className={`landing-search-input landing-dates-value${value ? "" : " is-placeholder"}`}>
          {value ? formatHeroShortDate(value) : placeholder}
        </span>
      </span>
    </button>
  );
}

export default function LandingDatesField({
  tripType,
  departureDate,
  returnDate,
  openTarget,
  onOpenTarget,
  onClose,
  onDatesChange,
}: {
  tripType: LandingTripType;
  departureDate: string;
  returnDate: string;
  openTarget: DateTarget | null;
  onOpenTarget: (target: DateTarget) => void;
  onClose: () => void;
  onDatesChange: (departureDate: string, returnDate: string) => void;
}) {
  const [mounted, setMounted] = useState(false);
  const today = getTodayIso();
  const seedDate =
    openTarget === "return" ? returnDate || departureDate || today : departureDate || today;
  const initialMonth = parseIsoToLocalDate(seedDate) ?? parseIsoToLocalDate(today)!;
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(initialMonth));

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!openTarget) return;
    const nextSeed =
      openTarget === "return" ? returnDate || departureDate || today : departureDate || today;
    const parsed = parseIsoToLocalDate(nextSeed);
    if (parsed) setViewMonth(startOfMonth(parsed));
  }, [openTarget, departureDate, returnDate, today]);

  useEffect(() => {
    if (!openTarget) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openTarget, onClose]);

  const handleDayClick = (iso: string) => {
    if (isPastDate(iso)) return;

    if (tripType === "one-way" || openTarget === "departure") {
      const nextReturn =
        tripType === "return" && returnDate && returnDate < iso ? "" : returnDate;
      onDatesChange(iso, tripType === "one-way" ? "" : nextReturn);
      if (tripType === "return" && !returnDate) {
        onOpenTarget("return");
        return;
      }
      onClose();
      return;
    }

    if (departureDate && iso < departureDate) {
      onDatesChange(iso, "");
      onOpenTarget("return");
      return;
    }

    onDatesChange(departureDate, iso);
    onClose();
  };

  const canGoPrev =
    viewMonth.getTime() > startOfMonth(parseIsoToLocalDate(today)!).getTime();
  const days = buildMonthGrid(viewMonth);
  const prompt =
    openTarget === "return" ? "Choose your return date" : "Choose your departure date";

  const modal =
    openTarget && mounted
      ? createPortal(
          <div className="alerts-month-modal" role="presentation">
            <button
              type="button"
              className="alerts-month-modal-backdrop"
              aria-label="Close calendar"
              onClick={onClose}
            />
            <div
              className="alerts-month-modal-sheet landing-dates-modal-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Select travel dates"
            >
              <div className="alerts-month-modal-header">
                <div>
                  <p className="alerts-month-prompt">{prompt}</p>
                  <div className="alerts-month-summary">
                    <span className={departureDate ? "is-set" : ""}>
                      {departureDate ? formatHeroShortDate(departureDate) : "Departure"}
                    </span>
                    {tripType === "return" ? (
                      <>
                        <span className="alerts-month-summary-sep" aria-hidden="true">
                          →
                        </span>
                        <span className={returnDate ? "is-set" : ""}>
                          {returnDate ? formatHeroShortDate(returnDate) : "Return"}
                        </span>
                      </>
                    ) : null}
                  </div>
                </div>
                <button type="button" className="alerts-month-modal-close" onClick={onClose}>
                  Done
                </button>
              </div>

              <div className="alerts-month-nav">
                <button
                  type="button"
                  className="alerts-month-nav-btn"
                  aria-label="Previous month"
                  disabled={!canGoPrev}
                  onClick={() => setViewMonth((prev) => addMonths(prev, -1))}
                >
                  <ChevronLeftIcon />
                </button>
                <p className="alerts-month-year">{monthLabel(viewMonth)}</p>
                <button
                  type="button"
                  className="alerts-month-nav-btn"
                  aria-label="Next month"
                  onClick={() => setViewMonth((prev) => addMonths(prev, 1))}
                >
                  <ChevronRightIcon />
                </button>
              </div>

              <div className="landing-dates-calendar-weekdays" aria-hidden="true">
                {WEEKDAY_LABELS.map((label) => (
                  <span key={label}>{label}</span>
                ))}
              </div>
              <div className="landing-dates-calendar-days" role="grid" aria-label={monthLabel(viewMonth)}>
                {days.map(({ iso, inMonth }) => {
                  const disabled = !inMonth || isPastDate(iso);
                  const isDeparture = iso === departureDate;
                  const isReturn = tripType === "return" && iso === returnDate;
                  const inRange =
                    tripType === "return" &&
                    Boolean(departureDate) &&
                    Boolean(returnDate) &&
                    iso > departureDate &&
                    iso < returnDate;
                  const isToday = iso === today;

                  return (
                    <button
                      key={iso}
                      type="button"
                      role="gridcell"
                      disabled={disabled}
                      aria-label={iso}
                      aria-selected={isDeparture || isReturn}
                      className={[
                        "landing-dates-calendar-day",
                        !inMonth ? "is-outside" : "",
                        disabled ? "is-disabled" : "",
                        isToday ? "is-today" : "",
                        isDeparture ? "is-departure" : "",
                        isReturn ? "is-return" : "",
                        inRange ? "is-in-range" : "",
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
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="landing-dates-fields">
      <DateSlot
        label={tripType === "return" ? "Depart" : "Date"}
        value={departureDate}
        placeholder="Add date"
        active={openTarget === "departure"}
        onOpen={() => onOpenTarget("departure")}
      />

      {tripType === "return" ? (
        <DateSlot
          label="Return"
          value={returnDate}
          placeholder="Add date"
          active={openTarget === "return"}
          onOpen={() => onOpenTarget("return")}
        />
      ) : null}

      {modal}
    </div>
  );
}
