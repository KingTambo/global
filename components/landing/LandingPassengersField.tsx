"use client";

import { useEffect, useRef } from "react";

function UsersIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M3.5 18.5c.8-2.8 2.9-4.2 5.5-4.2s4.7 1.4 5.5 4.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="17" cy="9" r="2.4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M15.2 18.5c.5-1.7 1.6-2.8 3.3-3.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function formatLandingPassengersLabel(adults: number, children: number): string {
  const adultLabel = adults === 1 ? "1 Adult" : `${adults} Adults`;
  if (children <= 0) return adultLabel;
  const childLabel = children === 1 ? "1 Child" : `${children} Children`;
  return `${adultLabel}, ${childLabel}`;
}

function StepperRow({
  label,
  hint,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="landing-passengers-row">
      <div className="landing-passengers-row-copy">
        <span className="landing-passengers-row-label">{label}</span>
        <span className="landing-passengers-row-hint">{hint}</span>
      </div>
      <div className="landing-passengers-stepper">
        <button
          type="button"
          aria-label={`Decrease ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
        >
          −
        </button>
        <span>{value}</span>
        <button
          type="button"
          aria-label={`Increase ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
        >
          +
        </button>
      </div>
    </div>
  );
}

export default function LandingPassengersField({
  adults,
  childrenCount,
  open,
  onOpen,
  onClose,
  onAdultsChange,
  onChildrenChange,
}: {
  adults: number;
  childrenCount: number;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onAdultsChange: (value: number) => void;
  onChildrenChange: (value: number) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);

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

  return (
    <div
      ref={wrapRef}
      className={`landing-search-field landing-search-field--passengers${open ? " is-open" : ""}`}
    >
      <button
        type="button"
        className="landing-passengers-trigger"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          if (open) onClose();
          else onOpen();
        }}
      >
        <span className="landing-search-icon" aria-hidden="true">
          <UsersIcon />
        </span>
        <span className="landing-search-content">
          <span className="landing-search-label">Passengers</span>
          <span className="landing-search-input">
            {formatLandingPassengersLabel(adults, childrenCount)}
          </span>
        </span>
      </button>

      {open ? (
        <div className="landing-passengers-panel" role="dialog" aria-label="Select passengers">
          <StepperRow
            label="Adults"
            hint="12+"
            value={adults}
            min={1}
            max={9}
            onChange={onAdultsChange}
          />
          <StepperRow
            label="Children"
            hint="0–11"
            value={childrenCount}
            min={0}
            max={8}
            onChange={onChildrenChange}
          />
        </div>
      ) : null}
    </div>
  );
}
