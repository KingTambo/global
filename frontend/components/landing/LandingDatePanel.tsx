"use client";

import { useMemo, useState } from "react";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function parseIsoDate(value: string) {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function LandingDatePanel({
  value,
  minDate,
  onSelect,
}: {
  value: string;
  minDate: string;
  onSelect: (isoDate: string) => void;
}) {
  const selected = parseIsoDate(value);
  const min = parseIsoDate(minDate) ?? new Date();
  const [viewMonth, setViewMonth] = useState(() =>
    startOfMonth(selected ?? min),
  );

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
      }).format(viewMonth),
    [viewMonth],
  );

  const days = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ iso: string; day: number; disabled: boolean } | null> =
      [];

    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day, 12);
      const iso = toIsoDate(date);
      const disabled = iso < minDate;
      cells.push({ iso, day, disabled });
    }

    return cells;
  }, [minDate, viewMonth]);

  const canGoPrev = viewMonth.getTime() > startOfMonth(min).getTime();

  return (
    <div className="landing-date-panel" role="dialog" aria-label="Choose departure date">
      <div className="landing-date-panel-nav">
        <button
          type="button"
          className="landing-date-panel-nav-btn"
          aria-label="Previous month"
          disabled={!canGoPrev}
          onClick={() => setViewMonth((current) => addMonths(current, -1))}
        >
          ‹
        </button>
        <p className="landing-date-panel-month">{monthLabel}</p>
        <button
          type="button"
          className="landing-date-panel-nav-btn"
          aria-label="Next month"
          onClick={() => setViewMonth((current) => addMonths(current, 1))}
        >
          ›
        </button>
      </div>

      <div className="landing-date-panel-weekdays" aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="landing-date-panel-grid">
        {days.map((cell, index) =>
          cell ? (
            <button
              key={cell.iso}
              type="button"
              className={`landing-date-panel-day${
                value === cell.iso ? " is-selected" : ""
              }${cell.iso === minDate ? " is-today" : ""}`}
              disabled={cell.disabled}
              onClick={() => onSelect(cell.iso)}
            >
              {cell.day}
            </button>
          ) : (
            <span key={`empty-${index}`} className="landing-date-panel-empty" />
          ),
        )}
      </div>
    </div>
  );
}
