"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { formatTravelMonths, sortMonthValues } from "@/lib/price-alerts";

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseMonthValue(value: string): { year: number; month: number } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]) };
}

function toMonthValue(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

function monthsBetween(start: string, end: string): string[] {
  const a = parseMonthValue(start);
  const b = parseMonthValue(end);
  if (!a || !b) return sortMonthValues([start, end]);

  let year = a.year;
  let month = a.month;
  const endYear = b.year;
  const endMonth = b.month;
  const values: string[] = [];

  while (year < endYear || (year === endYear && month <= endMonth)) {
    values.push(toMonthValue(year, month));
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }

  return values;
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

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 3.5V7M16 3.5V7M3.5 10h17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

type MonthMode = "one" | "range";

export default function AlertMonthRangeField({
  months,
  minMonth,
  onChange,
  variant = "alerts",
}: {
  months: string[];
  minMonth: string;
  onChange: (months: string[]) => void;
  variant?: "alerts" | "landing";
}) {
  const selected = useMemo(() => sortMonthValues(months), [months]);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<MonthMode>("one");
  const [pickStep, setPickStep] = useState<"start" | "end">("start");
  const [draftStart, setDraftStart] = useState(selected[0] || "");
  const [draftEnd, setDraftEnd] = useState(selected[selected.length - 1] || "");
  const [viewYear, setViewYear] = useState(
    () => parseMonthValue(selected[0] || minMonth)?.year ?? new Date().getFullYear(),
  );

  const min = useMemo(() => parseMonthValue(minMonth), [minMonth]);
  const minYear = min?.year ?? new Date().getFullYear();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const nextMode: MonthMode = selected.length > 1 ? "range" : "one";
    setMode(nextMode);
    setDraftStart(selected[0] || "");
    setDraftEnd(selected[selected.length - 1] || selected[0] || "");
    setPickStep("start");
    setViewYear(parseMonthValue(selected[0] || minMonth)?.year ?? new Date().getFullYear());
  }, [open, selected, minMonth]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.classList.add("alerts-month-modal-open");
    document.body.classList.add("alerts-month-modal-open");
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      root.classList.remove("alerts-month-modal-open");
      document.body.classList.remove("alerts-month-modal-open");
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function close() {
    setOpen(false);
  }

  function setMonthMode(next: MonthMode) {
    setMode(next);
    setPickStep("start");
    setDraftStart("");
    setDraftEnd("");
  }

  function selectMonth(monthIndex: number) {
    const value = toMonthValue(viewYear, monthIndex + 1);
    if (minMonth && value < minMonth) return;

    if (mode === "one") {
      setDraftStart(value);
      setDraftEnd(value);
      onChange([value]);
      setOpen(false);
      return;
    }

    if (pickStep === "start") {
      setDraftStart(value);
      setDraftEnd(value);
      setPickStep("end");
      return;
    }

    const start = value < draftStart ? value : draftStart;
    const end = value < draftStart ? draftStart : value;
    setDraftStart(start);
    setDraftEnd(end);
    onChange(monthsBetween(start, end));
    setPickStep("start");
    setOpen(false);
  }

  const rangeStart = draftStart;
  const rangeEnd = mode === "range" && pickStep === "end" ? draftStart : draftEnd;

  const label = formatTravelMonths(selected);

  const modal =
    open && mounted
      ? createPortal(
          <div className="alerts-month-modal" role="presentation">
            <button
              type="button"
              className="alerts-month-modal-backdrop"
              aria-label="Close calendar"
              onClick={close}
            />
            <div
              className="alerts-month-modal-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Choose travel months"
            >
              <div className="alerts-month-modal-header">
                <p className="alerts-month-prompt">Pick a month</p>
                <div className="alerts-month-mode" role="group" aria-label="Selection type">
                  <button
                    type="button"
                    className={`alerts-month-mode-btn${mode === "one" ? " is-selected" : ""}`}
                    aria-pressed={mode === "one"}
                    onClick={() => setMonthMode("one")}
                  >
                    One month
                  </button>
                  <button
                    type="button"
                    className={`alerts-month-mode-btn${mode === "range" ? " is-selected" : ""}`}
                    aria-pressed={mode === "range"}
                    onClick={() => setMonthMode("range")}
                  >
                    Range
                  </button>
                </div>
              </div>

              <div className="alerts-month-nav">
                <button
                  type="button"
                  className="alerts-month-nav-btn"
                  aria-label="Previous year"
                  disabled={viewYear <= minYear}
                  onClick={() => setViewYear((year) => year - 1)}
                >
                  <ChevronLeftIcon />
                </button>
                <p className="alerts-month-year">{viewYear}</p>
                <button
                  type="button"
                  className="alerts-month-nav-btn"
                  aria-label="Next year"
                  onClick={() => setViewYear((year) => year + 1)}
                >
                  <ChevronRightIcon />
                </button>
              </div>

              <div className="alerts-month-grid" role="grid" aria-label={`Months in ${viewYear}`}>
                {MONTH_SHORT.map((monthLabel, index) => {
                  const value = toMonthValue(viewYear, index + 1);
                  const disabled = Boolean(minMonth && value < minMonth);
                  const isSingle = Boolean(rangeStart && rangeStart === rangeEnd && value === rangeStart);
                  const isStart = Boolean(rangeStart && value === rangeStart);
                  const isEnd = Boolean(rangeEnd && value === rangeEnd && !isSingle);
                  const inRange = Boolean(
                    rangeStart && rangeEnd && value > rangeStart && value < rangeEnd,
                  );

                  return (
                    <button
                      key={value}
                      type="button"
                      role="gridcell"
                      className={[
                        "alerts-month-cell",
                        disabled ? "is-disabled" : "",
                        isStart ? "is-start" : "",
                        isEnd ? "is-end" : "",
                        isSingle ? "is-single" : "",
                        inRange ? "is-in-range" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      disabled={disabled}
                      onClick={() => selectMonth(index)}
                    >
                      {monthLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  if (variant === "landing") {
    return (
      <div
        className={`landing-search-field landing-search-field--window${open ? " is-open" : ""}`}
      >
        <button
          type="button"
          className="landing-cabin-trigger"
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <span className="landing-search-icon" aria-hidden="true">
            <CalendarIcon />
          </span>
          <span className="landing-search-content">
            <span className="landing-search-label">Travel anytime</span>
            <span className="landing-search-input">{label}</span>
          </span>
        </button>
        {modal}
      </div>
    );
  }

  return (
    <div className={`alerts-month-field${open ? " is-open" : ""}`}>
      <span className="alerts-field-label">Travel months</span>
      <button
        type="button"
        className="alerts-month-trigger"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <span className="alerts-month-trigger-icon" aria-hidden="true">
          <CalendarIcon />
        </span>
        <span className="alerts-month-trigger-text">{label}</span>
      </button>
      {modal}
    </div>
  );
}
