"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseMonthValue(value: string): { year: number; month: number } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]) };
}

function toMonthValue(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

function formatMonthValue(value: string): string {
  const parsed = parseMonthValue(value);
  if (!parsed) return "Select";
  return `${MONTH_SHORT[parsed.month - 1]} ${parsed.year}`;
}

function formatRange(start: string, end: string): string {
  const a = parseMonthValue(start);
  const b = parseMonthValue(end);
  if (!a || !b) return "Choose months";
  if (a.year === b.year && a.month === b.month) {
    return `${MONTH_SHORT[a.month - 1]} ${a.year}`;
  }
  if (a.year === b.year) {
    return `${MONTH_SHORT[a.month - 1]} – ${MONTH_SHORT[b.month - 1]} ${a.year}`;
  }
  return `${MONTH_SHORT[a.month - 1]} ${a.year} – ${MONTH_SHORT[b.month - 1]} ${b.year}`;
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

export default function AlertMonthRangeField({
  start,
  end,
  minMonth,
  onChange,
}: {
  start: string;
  end: string;
  minMonth: string;
  onChange: (start: string, end: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pickStep, setPickStep] = useState<"start" | "end">("start");
  const [draftStart, setDraftStart] = useState(start);
  const [viewYear, setViewYear] = useState(() => parseMonthValue(start)?.year ?? new Date().getFullYear());

  const min = useMemo(() => parseMonthValue(minMonth), [minMonth]);
  const minYear = min?.year ?? new Date().getFullYear();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setDraftStart(start);
    setPickStep("start");
    setViewYear(parseMonthValue(start)?.year ?? new Date().getFullYear());
  }, [open, start]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function close() {
    setOpen(false);
  }

  function selectMonth(monthIndex: number) {
    const value = toMonthValue(viewYear, monthIndex + 1);
    if (minMonth && value < minMonth) return;

    if (pickStep === "start") {
      setDraftStart(value);
      setPickStep("end");
      onChange(value, value);
      return;
    }

    if (value < draftStart) {
      onChange(value, draftStart);
    } else {
      onChange(draftStart, value);
    }
    setPickStep("start");
    setOpen(false);
  }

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
                <div>
                  <p className="alerts-month-prompt">
                    {pickStep === "start" ? "Choose the first month" : "Choose the last month"}
                  </p>
                  <div className="alerts-month-summary">
                    <span className={draftStart ? "is-set" : ""}>
                      {formatMonthValue(draftStart || start)}
                    </span>
                    <span className="alerts-month-summary-sep">→</span>
                    <span className={pickStep === "end" || end !== draftStart ? "is-set" : ""}>
                      {pickStep === "end" ? "…" : formatMonthValue(end)}
                    </span>
                  </div>
                </div>
                <button type="button" className="alerts-month-modal-close" onClick={close}>
                  Done
                </button>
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
                {MONTH_SHORT.map((label, index) => {
                  const value = toMonthValue(viewYear, index + 1);
                  const disabled = Boolean(minMonth && value < minMonth);
                  const rangeStart = draftStart || start;
                  const rangeEnd = pickStep === "end" ? rangeStart : end;
                  const isSingle = rangeStart === rangeEnd && value === rangeStart;
                  const isStart = value === rangeStart;
                  const isEnd = value === rangeEnd && !isSingle;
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
                      {label}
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
    <div className={`alerts-month-field${open ? " is-open" : ""}`}>
      <span className="alerts-field-label">Travel anytime between</span>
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
        <span className="alerts-month-trigger-text">{formatRange(start, end)}</span>
      </button>
      {modal}
    </div>
  );
}
