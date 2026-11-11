"use client";

import { useEffect, useRef } from "react";

export type LandingCabinClass = "economy" | "business-first";

const CABIN_OPTIONS: Array<{ value: LandingCabinClass; label: string }> = [
  { value: "economy", label: "Economy" },
  { value: "business-first", label: "Business & First" },
];

function SeatIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 10.5V7.8A2.8 2.8 0 0 1 8.8 5h6.4A2.8 2.8 0 0 1 18 7.8v2.7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M5 14.5h14v2.2a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 16.7v-2.2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M8 18.5v1.5M16 18.5v1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function formatLandingCabinLabel(cabinClass: LandingCabinClass): string {
  return CABIN_OPTIONS.find((option) => option.value === cabinClass)?.label ?? "Economy";
}

export default function LandingCabinField({
  cabinClass,
  open,
  onOpen,
  onClose,
  onChange,
}: {
  cabinClass: LandingCabinClass;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onChange: (cabinClass: LandingCabinClass) => void;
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
      className={`landing-search-field landing-search-field--cabin${open ? " is-open" : ""}`}
    >
      <button
        type="button"
        className="landing-cabin-trigger"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => {
          if (open) onClose();
          else onOpen();
        }}
      >
        <span className="landing-search-icon" aria-hidden="true">
          <SeatIcon />
        </span>
        <span className="landing-search-content">
          <span className="landing-search-label">Cabin</span>
          <span className="landing-search-input">{formatLandingCabinLabel(cabinClass)}</span>
        </span>
      </button>

      {open ? (
        <ul className="landing-cabin-panel" role="listbox" aria-label="Cabin class">
          {CABIN_OPTIONS.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                role="option"
                aria-selected={cabinClass === option.value}
                className={cabinClass === option.value ? "is-active" : undefined}
                onClick={() => {
                  onChange(option.value);
                  onClose();
                }}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
